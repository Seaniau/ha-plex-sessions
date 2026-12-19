"""Independent Plex PIN sign-in, HTTPS manual setup and per-server options."""

from contextlib import suppress
from uuid import uuid4

import voluptuous as vol
from aiohttp import ClientError
from homeassistant import config_entries as ce
from homeassistant.core import callback
from homeassistant.data_entry_flow import UnknownFlow
from homeassistant.helpers import selector as sel
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .api import AuthError, Plex, origin
from .const import DOMAIN
from .sign_in import owned_servers, start_sign_in, wait_for_token

ERRORS = (ClientError, TimeoutError, KeyError, TypeError, ValueError, AttributeError)


class Flow(ce.ConfigFlow, domain=DOMAIN):
    VERSION = 1

    def __init__(self):
        self.client = uuid4().hex
        self.servers = {}
        self.poll_task = None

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
        """Open Plex in Home Assistant's native external step."""
        session = async_get_clientsession(self.hass)
        try:
            self.link, pin_id, lifetime = await start_sign_in(
                self.hass, session, self.client
            )
        except (*ERRORS, AuthError):
            return await self.async_step_retry()
        self.token = None
        self.failure = None
        self.poll_task = self.hass.async_create_background_task(
            self._wait_for_plex(session, pin_id, lifetime),
            "Plex Sessions sign-in",
            eager_start=False,
        )
        return await self.async_step_authorize()

    async def _wait_for_plex(self, session, pin_id, lifetime):
        try:
            self.token = await wait_for_token(session, self.client, pin_id, lifetime)
        except TimeoutError:
            self.failure = "expired"
        except (*ERRORS, AuthError):
            self.failure = "retry"
        # The external step signals the frontend, which fetches the next step.
        with suppress(UnknownFlow):
            await self.hass.config_entries.flow.async_configure(self.flow_id)

    @callback
    def async_remove(self):
        if self.poll_task and not self.poll_task.done():
            self.poll_task.cancel()

    async def async_step_authorize(self, user_input=None):
        if self.failure or self.token:
            return self.async_external_step_done(
                next_step_id=self.failure or "discover"
            )
        return self.async_external_step(step_id="authorize", url=self.link)

    async def async_step_expired(self, user_input=None):
        return self.async_show_menu(step_id="expired", menu_options=["plex", "manual"])

    async def async_step_retry(self, user_input=None):
        return self.async_show_menu(step_id="retry", menu_options=["plex", "manual"])

    async def async_step_discover(self, user_input=None):
        try:
            self.servers = await owned_servers(
                async_get_clientsession(self.hass), self.client, self.token
            )
        except (*ERRORS, AuthError):
            return await self.async_step_retry()
        finally:
            self.token = None
        if not self.servers:
            return self.async_abort(reason="no_servers")
        if self.source in (ce.SOURCE_REAUTH, ce.SOURCE_RECONFIGURE):
            server_id = self._existing_entry().unique_id
            if server_id not in self.servers:
                return self.async_abort(reason="wrong_server")
            return await self._try_local(server_id)
        if len(self.servers) == 1:
            return await self._try_local(next(iter(self.servers)))
        return await self.async_step_server()

    def _existing_entry(self):
        return (
            self._get_reauth_entry()
            if self.source == ce.SOURCE_REAUTH
            else self._get_reconfigure_entry()
        )

    async def async_step_server(self, user_input=None):
        if user_input:
            return await self._try_local(user_input["server"])
        choices = {k: v.name for k, v in self.servers.items()}
        return self.async_show_form(
            step_id="server",
            data_schema=vol.Schema({vol.Required("server"): vol.In(choices)}),
        )

    async def _try_local(self, server_id):
        """Use one verified local connection. Remote access always needs a choice."""
        self.selected = server_id
        server = self.servers[server_id]
        self.addresses = sorted(
            server.connections, key=lambda url: not server.connections[url]
        )
        if server.connections[self.addresses[0]]:
            result = await self.connect(self.addresses[0], server.token, server_id)
            if not isinstance(result, str):
                return result
            return await self.async_step_connection(error=result)
        return await self.async_step_connection()

    async def async_step_connection(self, user_input=None, *, error=None):
        server = self.servers[self.selected]
        if user_input:
            address = self.addresses[int(user_input["connection"])]
            result = await self.connect(address, server.token, self.selected)
            if not isinstance(result, str):
                return result
            error = result
        choices = {
            str(i): f"{'Local' if server.connections[url] else 'Remote'} · {url}"
            for i, url in enumerate(self.addresses)
        }
        return self.async_show_form(
            step_id="connection",
            description_placeholders={"server": server.name},
            data_schema=vol.Schema({vol.Required("connection"): vol.In(choices)}),
            errors={"base": error} if error else {},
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
            entry = self._existing_entry()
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
