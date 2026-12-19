"""Loopback TLS server exercises the real HTTPS and WSS transports."""

import asyncio
import ssl
from unittest.mock import patch

import pytest
import trustme
from aiohttp import ClientError, ClientSession, TCPConnector, web
from aiohttp.test_utils import TestServer

from custom_components.plex_sessions.api import Plex


@pytest.mark.parametrize("mode", ["plural", "singular", "redirect"])
async def test_plex_transport(socket_enabled, mode):
    ca = trustme.CA()
    server_context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ca.issue_cert("127.0.0.1").configure_cert(server_context)
    client_context = ssl.create_default_context()
    ca.configure_trust(client_context)
    received = []

    async def serve(req):
        received.append(req.path)
        assert req.headers["X-Plex-Token"] == "fixture"
        assert "fixture" not in req.query_string
        if req.path == "/status/sessions":
            return web.json_response({"MediaContainer": {"size": 0}})
        if mode == "singular" and "websockets" in req.path:
            raise web.HTTPNotFound()
        if mode == "redirect":
            raise web.HTTPFound("/other")
        ws = web.WebSocketResponse()
        await ws.prepare(req)
        await ws.send_str("incomplete")
        await ws.send_json({"NotificationContainer": {"type": "playing"}})
        await ws.close()
        return ws

    app = web.Application()
    app.router.add_get("/{path:.*}", serve)
    server = TestServer(app, scheme="https")
    await server.start_server(ssl=server_context)
    try:

        def session(**kwargs):
            return ClientSession(connector=TCPConnector(ssl=client_context), **kwargs)

        async with session() as http:
            client = Plex(
                http,
                {
                    "url": str(server.make_url("/")),
                    "client_id": "test",
                    "token": "fixture",
                },
            )
            assert await client.sessions() == []
            events = []
            with patch(
                "custom_components.plex_sessions.api.ClientSession", side_effect=session
            ):
                listener = client.listen(lambda: events.append("ready"), events.append)
                if mode == "redirect":
                    with pytest.raises(ClientError):
                        await asyncio.wait_for(listener, 5)
                    assert "/other" not in received
                else:
                    await asyncio.wait_for(listener, 5)
                    assert events == ["ready", {"type": "playing"}]
                    assert len(received) == (3 if mode == "singular" else 2)
    finally:
        await server.close()
