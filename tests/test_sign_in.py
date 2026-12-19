"""Exercise the native Home Assistant external flow with synthetic Plex responses."""

import asyncio
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch
from urllib.parse import parse_qs

import pytest
from aiohttp import ClientError
from homeassistant.core import callback
from homeassistant.data_entry_flow import EVENT_DATA_ENTRY_FLOW_PROGRESSED
from homeassistant.helpers.http import current_request
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.plex_sessions import sign_in
from custom_components.plex_sessions.api import Plex
from custom_components.plex_sessions.const import DOMAIN

pytestmark = pytest.mark.usefixtures("enable_custom_integrations")
PIN = {"id": 22, "code": "demo_pin", "expiresIn": 120}
TOKEN = {"authToken": "account_fixture"}
LOCAL = "https://local.plex.direct:32400"
REMOTE = "https://remote.plex.direct:4433"


def server(key="abc", local=True):
    connections = [{"uri": REMOTE, "local": False}]
    if local:
        connections.append({"uri": LOCAL, "local": True})
    return {
        "name": f"Test {key}",
        "owned": True,
        "provides": "server",
        "clientIdentifier": key,
        "accessToken": "server_fixture",
        "connections": connections,
    }


@pytest.fixture
def cloud(monkeypatch):
    mock = AsyncMock()
    monkeypatch.setattr(sign_in, "request", mock)
    monkeypatch.setattr(sign_in, "POLL_INTERVAL", 0)
    return mock


async def start(hass, context=None, fid=None):
    flow = hass.config_entries.flow
    if fid is None:
        fid = (await flow.async_init(DOMAIN, context=context or {"source": "user"}))[
            "flow_id"
        ]
    progressed = asyncio.Event()

    @callback
    def on_event(event):
        if event.data["flow_id"] == fid and event.data["refresh"]:
            progressed.set()

    hass.bus.async_listen_once(EVENT_DATA_ENTRY_FLOW_PROGRESSED, on_event)
    step = await flow.async_configure(fid, {"next_step_id": "plex"})
    assert step["type"] == "external"
    return step, progressed


async def advance(hass, waiting):
    step, progressed = waiting
    await asyncio.wait_for(progressed.wait(), 2)
    return await hass.config_entries.flow.async_configure(step["flow_id"])


@pytest.mark.parametrize(
    "base", ["http://homeassistant.local:8123", "https://example.ui.nabu.casa"]
)
async def test_popup_and_auto_local(hass, hass_client, base, cloud):
    approved = asyncio.Event()

    async def respond(session, url, auth, **kwargs):
        if url.endswith("/pins"):
            assert auth["Origin"] == base
            assert kwargs["params"] == {"strong": "true"}
            return PIN
        if url.endswith("/pins/22"):
            await approved.wait()
            return TOKEN
        assert url.endswith("/resources")
        assert auth["X-Plex-Token"] == TOKEN["authToken"]
        return [server(), {**server("other"), "owned": False}]

    cloud.side_effect = respond
    context = current_request.set(SimpleNamespace(headers={"HA-Frontend-Base": base}))
    try:
        waiting = await start(hass)
    finally:
        current_request.reset(context)
    step = waiting[0]
    client = await hass_client(None)
    query = parse_qs(step["url"].split("#?")[1])
    path = sign_in.ReturnPage.url
    assert query["forwardUrl"] == [base + path]
    assert query["code"] == [PIN["code"]]
    for _ in range(2):
        response = await client.get(path + "?flow_id=ignored")
        body = await response.text()
        assert response.status == 200
        assert "window.close()" in body and "ignored" not in body
        assert step["flow_id"] not in body and PIN["code"] not in body
        assert response.headers["Cache-Control"] == "no-store"
        assert "nonce-" in response.headers["Content-Security-Policy"]
        assert (
            hass.config_entries.flow.async_get(step["flow_id"])["step_id"]
            == "authorize"
        )
    with (
        patch.object(Plex, "identity", return_value=("abc", "Test")),
        patch.object(Plex, "sessions", return_value=[]),
    ):
        approved.set()
        result = await advance(hass, waiting)
        assert result["type"] == "create_entry"
        entry = result["result"]
        assert entry.data["url"] == LOCAL
        assert entry.data["token"] == "server_fixture"
        await hass.async_block_till_done()
        await hass.config_entries.async_remove(entry.entry_id)


async def test_multiple_servers_ask_once_and_no_automatic_remote(hass, cloud):
    cloud.side_effect = [PIN, TOKEN, [server(), server("two")]]
    flow = hass.config_entries.flow
    with patch.object(Plex, "identity", side_effect=ClientError) as identify:
        result = await advance(hass, await start(hass))
        assert result["step_id"] == "server"
        assert "server_fixture" not in str(result) and LOCAL not in str(result)
        identify.assert_not_awaited()
        fid = result["flow_id"]
        result = await flow.async_configure(fid, {"server": "two"})
        assert result["step_id"] == "connection"
        assert result["errors"]["base"] == "cannot_connect"
        identify.assert_awaited_once()
    with (
        patch.object(Plex, "identity", return_value=("two", "Second")),
        patch.object(Plex, "sessions", return_value=[]),
    ):
        result = await flow.async_configure(fid, {"connection": "1"})
        entry = result["result"]
        assert entry.unique_id == "two" and entry.data["url"] == REMOTE
        await hass.async_block_till_done()
        await hass.config_entries.async_remove(entry.entry_id)


async def test_wrong_machine_never_reads_sessions(hass, cloud):
    cloud.side_effect = [PIN, TOKEN, [server()]]
    with (
        patch.object(Plex, "identity", return_value=("different", "Unexpected")),
        patch.object(Plex, "sessions") as sessions,
    ):
        result = await advance(hass, await start(hass))
        assert result["reason"] == "wrong_server"
        sessions.assert_not_awaited()


@pytest.mark.parametrize("source", ["reauth", "reconfigure"])
async def test_existing_entry_uses_only_original_server(hass, cloud, source):
    entry = MockConfigEntry(
        domain=DOMAIN,
        unique_id="original",
        options={"notifications": True},
        data={"url": LOCAL, "token": "old", "client_id": "old"},
    )
    entry.add_to_hass(hass)
    cloud.side_effect = [PIN, TOKEN, [server(), server("original")]]
    context = {"source": source, "entry_id": entry.entry_id}
    with (
        patch.object(Plex, "identity", return_value=("original", "Test")),
        patch.object(Plex, "listen", return_value=None),
        patch.object(Plex, "sessions", return_value=[]),
    ):
        result = await advance(hass, await start(hass, context))
        assert result["reason"] == f"{source}_successful"
        await hass.async_block_till_done()
        assert entry.data["token"] == "server_fixture"
        assert entry.unique_id == "original"
        assert entry.options["notifications"] is True
        await hass.config_entries.async_remove(entry.entry_id)


@pytest.mark.parametrize(
    ("responses", "reason"),
    [
        ([{**PIN, "expiresIn": 0}], "expired"),
        ([PIN, {"authToken": None, "expiresIn": 0}], "expired"),
        ([PIN, ClientError, ClientError, ClientError], "retry"),
        ([PIN, TOKEN, ClientError], "retry"),
    ],
)
async def test_retry_with_fresh_pin(hass, cloud, responses, reason):
    cloud.side_effect = [*responses, {**PIN, "id": 23, "code": "new_code"}, TOKEN, []]
    result = await advance(hass, await start(hass))
    assert result["type"] == "menu" and result["step_id"] == reason
    waiting = await start(hass, fid=result["flow_id"])
    assert "new_code" in waiting[0]["url"]
    result = await advance(hass, waiting)
    assert result["reason"] == "no_servers"


async def test_abort_cancels_pending_request(hass, cloud):
    started = asyncio.Event()
    stopped = asyncio.Event()

    async def respond(session, url, *args, **kwargs):
        if url.endswith("/pins"):
            return PIN
        started.set()
        try:
            await asyncio.Event().wait()
        finally:
            stopped.set()

    cloud.side_effect = respond
    step, progressed = await start(hass)
    await asyncio.wait_for(started.wait(), 2)
    hass.config_entries.flow.async_abort(step["flow_id"])
    await asyncio.wait_for(stopped.wait(), 2)
    assert not progressed.is_set()
    assert cloud.await_count == 2
