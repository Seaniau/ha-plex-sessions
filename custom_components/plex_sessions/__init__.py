"""Plex Sessions lifecycle and authenticated views."""

import hashlib
import time
from pathlib import Path

import voluptuous as vol
from aiohttp import ClientError, web
from homeassistant.components import frontend, http, websocket_api
from homeassistant.const import Platform
from homeassistant.core import SupportsResponse, callback
from homeassistant.exceptions import (
    ConfigEntryAuthFailed,
    ConfigEntryError,
    ConfigEntryNotReady,
    ServiceValidationError,
    Unauthorized,
)
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.dispatcher import (
    async_dispatcher_connect,
    async_dispatcher_send,
)

from .api import AuthError, Plex
from .const import API_VERSION, CARD_PATH, DOMAIN, SIGNAL
from .coordinator import Sessions

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

PLATFORMS = [Platform.SENSOR]


def _snapshot(coordinator):
    return {
        "id": coordinator.entry.entry_id,
        "name": coordinator.entry.title,
        "available": coordinator.last_update_success,
        "sessions": coordinator.data if coordinator.last_update_success else [],
    }


@websocket_api.websocket_command({vol.Required("type"): "plex_sessions/subscribe"})
@callback
def subscribe(hass, connection, msg):
    """One subscription per connection can follow servers across reloads."""

    @callback
    def send():
        servers = hass.data[DOMAIN]["servers"].values()
        payload = {
            "version": API_VERSION,
            "now": time.time(),
            "servers": [
                _snapshot(server)
                for server in servers
                if server.allowed(connection.user)
            ],
        }
        connection.send_message(websocket_api.event_message(msg["id"], payload))

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL, send)
    connection.send_result(msg["id"])
    send()


class Artwork(http.HomeAssistantView):
    url = "/api/plex_sessions/art/{entry_id}/{ref}"
    name = "api:plex_sessions:art"
    requires_auth = True

    async def get(self, request, entry_id, ref):
        hass = request.app[http.KEY_HASS]
        server = hass.data[DOMAIN]["servers"].get(entry_id)
        user = request[http.KEY_HASS_USER]
        if not server or not server.allowed(user):
            raise web.HTTPNotFound()
        try:
            body, mime = await server.image(ref)
        except (ClientError, ValueError, AuthError, KeyError, TimeoutError):
            raise web.HTTPNotFound() from None
        if not server.allowed(user):
            raise web.HTTPNotFound()
        return web.Response(
            body=body,
            content_type=mime,
            headers={
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
            },
        )


async def async_setup(hass, config):
    path = Path(__file__).parent / "frontend" / "plex-sessions-card.js"
    content = await hass.async_add_executor_job(path.read_bytes)
    fingerprint = hashlib.sha256(content).hexdigest()[:16]
    servers = {}
    hass.data[DOMAIN] = {"servers": servers, "url": f"{CARD_PATH}?v={fingerprint}"}
    await hass.http.async_register_static_paths(
        [http.StaticPathConfig(CARD_PATH, str(path), True)]
    )
    hass.http.register_view(Artwork())
    websocket_api.async_register_command(hass, subscribe)

    async def get_sessions(call):
        if not call.context.user_id:
            raise Unauthorized()
        user = await hass.auth.async_get_user(call.context.user_id)
        server = servers.get(call.data["config_entry_id"])
        if not server or not server.allowed(user):
            raise Unauthorized()
        if not server.last_update_success:
            raise ServiceValidationError("Plex is unavailable")
        return _snapshot(server)

    hass.services.async_register(
        DOMAIN,
        "get_sessions",
        get_sessions,
        schema=vol.Schema({vol.Required("config_entry_id"): str}),
        supports_response=SupportsResponse.ONLY,
    )
    return True


async def async_setup_entry(hass, entry):
    api = Plex(async_get_clientsession(hass), entry.data)
    try:
        identifier, _ = await api.identity()
    except AuthError:
        raise ConfigEntryAuthFailed("Plex credentials rejected") from None
    except (ClientError, ValueError, TimeoutError, KeyError, TypeError, AttributeError):
        raise ConfigEntryNotReady("Plex is unavailable") from None
    if identifier != entry.unique_id:
        raise ConfigEntryError("Unexpected Plex server identity")
    coordinator = Sessions(hass, entry, api)
    entry.runtime_data = coordinator
    await coordinator.async_config_entry_first_refresh()
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    registry = hass.data[DOMAIN]
    if not registry["servers"]:
        frontend.add_extra_js_url(hass, registry["url"])
    registry["servers"][entry.entry_id] = coordinator

    @callback
    def publish():
        async_dispatcher_send(hass, SIGNAL)

    entry.async_on_unload(coordinator.async_add_listener(publish))
    coordinator.start()
    publish()
    return True


async def async_unload_entry(hass, entry):
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    registry = hass.data[DOMAIN]
    coordinator = registry["servers"].pop(entry.entry_id)
    if not registry["servers"]:
        frontend.remove_extra_js_url(hass, registry["url"])
    async_dispatcher_send(hass, SIGNAL)
    await coordinator.stop()
    return True
