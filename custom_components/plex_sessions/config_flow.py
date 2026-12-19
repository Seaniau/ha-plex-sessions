"""Independent Plex PIN sign-in, HTTPS manual setup and per-server options."""

from uuid import uuid4

import voluptuous as vol
from aiohttp import ClientError
from homeassistant import config_entries as ce
from homeassistant.core import callback
from homeassistant.helpers import selector as sel
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from yarl import URL

from .api import AuthError, Plex, headers, origin, request
from .const import DOMAIN

ERRORS = (ClientError, TimeoutError, KeyError, TypeError, ValueError, AttributeError)
CLOUD = "https://plex.tv/api/v2"


class Flow(ce.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    def __init__(self):
        self.client = uuid4().hex
        self.servers = {}
        self.pin = None

    @staticmethod
    @callback
    def async_get_options_flow(config_entry):
        return Options()

    async def async_step_user(self, user_input=None):
        return self.async_show_menu(step_id="user", menu_options=["plex", "manual"])

    async def async_step_reauth(self, entry_data):
        return await self.async_step_user()

    async def async_step_reconfigure(self, user_input=None):
        return await self.async_step_user()

    async def async_step_plex(self, user_input=None):
        session = async_get_clientsession(self.hass)
        errors = {}
        try:
            if not self.pin:
                pin = await request(
                    session,
                    CLOUD + "/pins",
                    headers(self.client),
                    method="POST",
                    params={"strong": "true"},
                )
                self.pin = int(pin["id"])
                self.link = (
                    "https://app.plex.tv/auth#?"
                    + URL()
                    .with_query(
                        {
                            "clientID": self.client,
                            "code": pin["code"],
                            "context[device][product]": "Plex Sessions",
                        }
                    )
                    .raw_query_string
                )
            elif user_input is not None:
                result = await request(
                    session, f"{CLOUD}/pins/{self.pin}", headers(self.client)
                )
                if token := result.get("authToken"):
                    resources = await request(
                        session,
                        CLOUD + "/resources",
                        headers(self.client, token),
                        params={"includeHttps": "1"},
                    )
                    for server in resources:
                        if not server.get("owned") or "server" not in server.get(
                            "provides", ""
                        ).split(","):
                            continue
                        for link in server.get("connections", []):
                            url = URL(link["uri"])
                            if url.scheme != "https" or not (url.host or "").endswith(
                                ".plex.direct"
                            ):
                                continue
                            self.servers[str(len(self.servers))] = (
                                server["name"],
                                origin(str(url)),
                                server.get("accessToken") or token,
                                server["clientIdentifier"],
                            )
                    if not self.servers:
                        return self.async_abort(reason="no_servers")
                    return await self.async_step_server()
                errors["base"] = "pending"
        except (*ERRORS, AuthError):
            return self.async_abort(reason="cannot_connect")
        return self.async_show_form(
            step_id="plex",
            data_schema=vol.Schema({}),
            description_placeholders={"url": self.link},
            errors=errors,
        )

    async def async_step_server(self, user_input=None):
        errors = {}
        if user_input:
            _, url, token, expected = self.servers[user_input["server"]]
            result = await self.connect(url, token, expected)
            if not isinstance(result, str):
                return result
            errors["base"] = result
        choices = {k: f"{v[0]} · {v[1]}" for k, v in self.servers.items()}
        return self.async_show_form(
            step_id="server",
            data_schema=vol.Schema({vol.Required("server"): vol.In(choices)}),
            errors=errors,
        )

    async def async_step_manual(self, user_input=None):
        errors = {}
        if user_input:
            try:
                url = origin(user_input["url"])
            except ValueError:
                errors["base"] = "invalid_url"
            else:
                result = await self.connect(url, user_input["token"].strip())
                if not isinstance(result, str):
                    return result
                errors["base"] = result
        return self.async_show_form(
            step_id="manual",
            errors=errors,
            data_schema=vol.Schema(
                {
                    vol.Required("url"): str,
                    vol.Required("token"): sel.TextSelector({"type": "password"}),
                }
            ),
        )

    async def connect(self, url, token, expected=None):
        if not token or any(ch.isspace() for ch in token):
            return "invalid_auth"
        data = {"url": url, "token": token, "client_id": self.client}
        api = Plex(async_get_clientsession(self.hass), data)
        try:
            server, title = await api.identity()
            if expected and expected != server:
                return self.async_abort(reason="wrong_server")
            await api.sessions()
        except AuthError:
            return "invalid_auth"
        except ERRORS:
            return "cannot_connect"
        await self.async_set_unique_id(server)
        if self.source in (ce.SOURCE_REAUTH, ce.SOURCE_RECONFIGURE):
            entry = (
                self._get_reauth_entry()
                if self.source == ce.SOURCE_REAUTH
                else self._get_reconfigure_entry()
            )
            if entry.unique_id != server:
                return self.async_abort(reason="wrong_server")
            return self.async_update_reload_and_abort(entry, data=data, title=title)
        self._abort_if_unique_id_configured()
        return self.async_create_entry(title=title, data=data)


class Options(ce.OptionsFlowWithReload):
    async def async_step_init(self, user_input=None):
        errors = {}
        if user_input is not None:
            if user_input.pop("ack", False) or user_input["exposure"] != "full":
                return self.async_create_entry(title="", data=user_input)
            errors["ack"] = "ack"
        opts = user_input or self.config_entry.options
        users = [
            {"value": u.id, "label": u.name or u.id}
            for u in await self.hass.auth.async_get_users()
            if u.is_active and not u.is_admin and not u.system_generated
        ]
        valid = {u["value"] for u in users}
        fields = {
            vol.Optional(
                "users", default=[u for u in opts.get("users", []) if u in valid]
            ): sel.SelectSelector({"options": users, "multiple": True}),
            vol.Required(
                "notifications", default=opts.get("notifications", False)
            ): bool,
        }
        for key, default in (
            ("active", 10),
            ("idle", 30),
            ("reconcile_active", 30),
            ("reconcile_idle", 120),
        ):
            fields[vol.Required(key, default=opts.get(key, default))] = vol.All(
                vol.Coerce(int), vol.Range(min=5, max=600)
            )
        fields[vol.Required("exposure", default=opts.get("exposure", "off"))] = vol.In(
            {"off": "Disabled", "anonymous": "Anonymised", "full": "Full"}
        )
        fields[vol.Optional("ack", default=False)] = bool
        return self.async_show_form(
            step_id="init", data_schema=vol.Schema(fields), errors=errors
        )
