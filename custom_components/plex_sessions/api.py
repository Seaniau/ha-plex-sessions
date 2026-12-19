"""Small, read-only Plex client. Never put credentials in URLs."""

import json

from aiohttp import (
    ClientError,
    ClientSession,
    ClientTimeout,
    DummyCookieJar,
    WSMsgType,
    WSServerHandshakeError,
)
from yarl import URL

from .models import ART_PATH, snapshot


class AuthError(Exception):
    """Server rejected the Plex token."""


def origin(value):
    url = URL(value)
    if (
        url.scheme != "https"
        or not url.host
        or url.user is not None
        or url.password is not None
        or url.path != "/"
        or url.query_string
        or url.fragment
        or "\\" in value
        or any(ch.isspace() for ch in value)
    ):
        raise ValueError("Expected an HTTPS origin")
    return str(url.origin())


def headers(client, token=None):
    result = {
        "Accept": "application/json",
        "X-Plex-Product": "Plex Sessions",
        "X-Plex-Client-Identifier": client,
    }
    if token:
        result["X-Plex-Token"] = token
    return result


async def request(session, url, auth, *, method="GET", params=None, image=False):
    limit = 4 * 1024 * 1024 if image else 8 * 1024 * 1024
    async with session.request(
        method,
        url,
        headers=auth,
        params=params,
        allow_redirects=False,
        timeout=ClientTimeout(total=12),
    ) as response:
        if response.status in (401, 403):
            raise AuthError
        if response.status != 200 and not (method == "POST" and response.status == 201):
            raise ClientError("Plex request failed")
        body = bytearray()
        async for chunk in response.content.iter_chunked(65536):
            body.extend(chunk)
            if len(body) > limit:
                raise ValueError("Oversize response")
        if image:
            valid = {
                "image/jpeg": b"\xff\xd8\xff",
                "image/png": b"\x89PNG\r\n\x1a\n",
                "image/webp": b"RIFF",
            }
            mime = response.content_type
            if (
                mime not in valid
                or not body.startswith(valid[mime])
                or (mime == "image/webp" and body[8:12] != b"WEBP")
            ):
                raise ValueError("Unexpected image")
            return bytes(body), mime
        return json.loads(body)


class Plex:
    def __init__(self, session, data):
        self.session = session
        self.base = origin(data["url"])
        self.auth = headers(data["client_id"], data["token"])

    async def identity(self):
        result = await request(self.session, self.base + "/", self.auth)
        server = result["MediaContainer"]
        if not server.get("machineIdentifier"):
            raise ValueError("Missing server identity")
        return server["machineIdentifier"], server.get("friendlyName") or "Plex"

    async def sessions(self):
        return snapshot(
            await request(self.session, self.base + "/status/sessions", self.auth)
        )

    async def artwork(self, path):
        if not ART_PATH.fullmatch(path):
            raise ValueError("Untrusted path")
        return await request(
            self.session,
            self.base + path,
            {**self.auth, "Accept": "image/jpeg,image/png,image/webp"},
            image=True,
        )

    async def listen(self, connected, notify):
        """Constrain WebSocket redirects even on clients that follow them by default."""

        async def reject_redirect(req, handler):
            response = await handler(req)
            if 300 <= response.status < 400:
                response.close()
                raise ClientError("WebSocket redirect blocked")
            return response

        async with ClientSession(
            middlewares=(reject_redirect,),
            cookie_jar=DummyCookieJar(),
            timeout=ClientTimeout(total=12),
        ) as ws_session:
            for path in ("/:/websockets/notifications", "/:/websocket/notifications"):
                try:
                    ws = await ws_session.ws_connect(
                        URL(self.base + path).with_scheme("wss"),
                        headers=self.auth,
                        heartbeat=30,
                        max_msg_size=1024 * 1024,
                    )
                except WSServerHandshakeError as err:
                    if err.status in (400, 404) and "websockets" in path:
                        continue
                    raise
                async with ws:
                    connected()
                    async for msg in ws:
                        if msg.type == WSMsgType.ERROR:
                            break
                        if msg.type not in (WSMsgType.TEXT, WSMsgType.BINARY):
                            continue
                        try:
                            value = msg.json()
                        except (ValueError, UnicodeError):
                            continue
                        if isinstance(value, dict):
                            notify(value.get("NotificationContainer", value))
                return
