"""Plex sign-in helpers. Only a verified PIN can advance setup."""

import asyncio
from dataclasses import dataclass, field
from secrets import token_urlsafe

from aiohttp import ClientError, web
from homeassistant.components.http import HomeAssistantView
from homeassistant.helpers.http import current_request
from yarl import URL

from .api import headers, origin, request

CLOUD = "https://plex.tv/api/v2"
POLL_INTERVAL = 2
MAX_WAIT = 300


class ReturnPage(HomeAssistantView):
    """Close the Plex popup. This public page has no access to any flow."""

    url = "/api/plex_sessions/auth/return"
    name = "api:plex_sessions:auth:return"
    requires_auth = False

    async def get(self, request):
        nonce = token_urlsafe()
        return web.Response(
            content_type="text/html",
            headers={
                "Cache-Control": "no-store",
                "Referrer-Policy": "no-referrer",
                "Content-Security-Policy": (
                    f"default-src 'none'; script-src 'nonce-{nonce}'; "
                    "base-uri 'none'; frame-ancestors 'none'"
                ),
            },
            text=f"""<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>Plex Sessions</title>
<h1>Return to Home Assistant</h1>
<p>You can close this window. Plex Sessions will continue automatically
once Plex confirms your sign-in.</p>
<script nonce="{nonce}">window.close()</script></html>""",
        )


def frontend_origin(hass):
    """Use the frontend's actual origin, including a remote HA Cloud address."""
    req = current_request.get()
    if req is None or not (base := req.headers.get("HA-Frontend-Base")):
        return None
    try:
        url = URL(base)
        if (
            url.scheme not in ("http", "https")
            or not url.host
            or str(url.origin()) != base
        ):
            return None
    except ValueError:
        return None
    if ReturnPage.name not in hass.data:
        hass.http.register_view(ReturnPage)
        hass.data[ReturnPage.name] = True
    return base


async def start_sign_in(hass, session, client):
    auth = headers(client)
    # Plex validates forwardUrl against the origin that requested the PIN.
    base = frontend_origin(hass)
    if base:
        auth["Origin"] = base
    pin = await request(
        session,
        CLOUD + "/pins",
        auth,
        method="POST",
        params={"strong": "true"},
    )
    params = {
        "clientID": client,
        "code": pin["code"],
        "context[device][product]": "Plex Sessions",
    }
    if base:
        params["forwardUrl"] = base + ReturnPage.url
    link = "https://app.plex.tv/auth#?" + URL().with_query(params).raw_query_string
    return link, int(pin["id"]), min(MAX_WAIT, int(pin.get("expiresIn", MAX_WAIT)))


async def wait_for_token(session, client, pin_id, lifetime):
    """Poll only Plex's PIN service, including when the popup cannot return."""
    failures = 0
    async with asyncio.timeout(lifetime):
        while True:
            await asyncio.sleep(POLL_INTERVAL)
            try:
                result = await request(
                    session, f"{CLOUD}/pins/{pin_id}", headers(client)
                )
            except (ClientError, TimeoutError):
                failures += 1
                if failures >= 3:
                    raise ClientError("Plex sign-in unavailable") from None
                continue
            failures = 0
            if token := result.get("authToken"):
                return token
            if result.get("expiresIn") == 0:
                raise TimeoutError


@dataclass
class Server:
    name: str
    token: str = field(repr=False)
    connections: dict[str, bool] = field(default_factory=dict)


async def owned_servers(session, client, token):
    """Group validated HTTPS addresses by Plex machine identifier."""
    resources = await request(
        session,
        CLOUD + "/resources",
        headers(client, token),
        params={"includeHttps": "1"},
    )
    servers = {}
    for item in resources:
        if item.get("owned") is not True or "server" not in item.get(
            "provides", ""
        ).split(","):
            continue
        if not (identifier := item.get("clientIdentifier")):
            continue
        for link in item.get("connections", []):
            try:
                address = origin(link["uri"])
                if not URL(address).host.endswith(".plex.direct"):
                    continue
            except (KeyError, ValueError, TypeError):
                continue
            server = servers.setdefault(
                identifier, Server(item["name"], item.get("accessToken") or token)
            )
            server.connections[address] = link.get("local") is True and not link.get(
                "relay"
            )
    return servers
