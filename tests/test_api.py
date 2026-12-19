from unittest.mock import patch

import pytest
from aiohttp import ClientError
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from custom_components.plex_sessions.api import AuthError, Plex

BASE = "https://plex.example"
PATH = "/library/metadata/2/thumb"


def client(hass):
    return Plex(
        async_get_clientsession(hass),
        {"url": BASE, "client_id": "id", "token": "secret"},
    )


async def test_rest(hass, aioclient_mock):
    aioclient_mock.get(BASE + "/status/sessions", json={"MediaContainer": {"size": 0}})
    assert await client(hass).sessions() == []
    req = aioclient_mock.mock_calls[-1]
    assert "secret" not in str(req[1])
    assert req[3]["X-Plex-Token"] == "secret"


async def test_bad_auth(hass, aioclient_mock):
    aioclient_mock.get(BASE + "/status/sessions", status=401)
    with pytest.raises(AuthError):
        await client(hass).sessions()


@pytest.mark.parametrize(
    ("status", "content"), [(302, b""), (200, b"<svg/>"), (200, b"not a jpeg")]
)
async def test_no_redirect_or_nonimage(hass, aioclient_mock, status, content):
    aioclient_mock.get(
        BASE + PATH,
        status=status,
        content=content,
        headers={"Location": "https://unrelated.example", "Content-Type": "image/jpeg"},
    )
    with pytest.raises((ClientError, ValueError)):
        await client(hass).artwork(PATH)
    assert len(aioclient_mock.mock_calls) == 1


async def test_manual(hass, enable_custom_integrations):
    flow = hass.config_entries.flow
    result = await flow.async_init("plex_sessions", context={"source": "user"})
    assert result["type"] == "menu"
    result = await flow.async_configure(result["flow_id"], {"next_step_id": "manual"})
    assert result["type"] == "form"
    result = await flow.async_configure(
        result["flow_id"], {"url": "http://plex", "token": "fake"}
    )
    assert result["errors"]["base"] == "invalid_url"
    with (
        patch.object(Plex, "identity", return_value=("abc", "Example")),
        patch.object(Plex, "sessions", return_value=[]),
    ):
        result = await flow.async_configure(
            result["flow_id"], {"url": BASE, "token": "fake"}
        )
        assert result["type"] == "create_entry"
        await hass.async_block_till_done()
        entry = result["result"]
        assert entry.unique_id == "abc"
        opts = hass.config_entries.options
        form = await opts.async_init(entry.entry_id)
        assert form["type"] == "form"
        out = await opts.async_configure(form["flow_id"], {"exposure": "full"})
        assert out["errors"]["ack"] == "ack"
        out = await opts.async_configure(form["flow_id"], {"exposure": "anonymous"})
        assert out["type"] == "create_entry"
        await hass.async_block_till_done()
        await hass.config_entries.async_remove(entry.entry_id)


async def test_independent_sign_in(hass, enable_custom_integrations):
    import asyncio
    from unittest.mock import AsyncMock

    from homeassistant.core import callback
    from homeassistant.data_entry_flow import EVENT_DATA_ENTRY_FLOW_PROGRESSED

    from custom_components.plex_sessions import sign_in

    answers = [
        {"id": 321, "code": "fake_code"},
        {"authToken": None},
        {"authToken": "cloud_fixture"},
        [
            {
                "name": "Test",
                "owned": True,
                "provides": "server",
                "clientIdentifier": "abc",
                "accessToken": "server_fixture",
                "connections": [
                    {"uri": "https://test.plex.direct:32400"},
                    {"uri": "http://invalid.plex.direct"},
                    {"uri": "https://plex.direct.untrusted.example"},
                ],
            }
        ],
    ]
    flow = hass.config_entries.flow
    with (
        patch.object(sign_in, "request", new=AsyncMock(side_effect=answers)),
        patch.object(sign_in, "POLL_INTERVAL", 0),
        patch.object(Plex, "identity", return_value=("abc", "Test")),
        patch.object(Plex, "sessions", return_value=[]),
    ):
        result = await flow.async_init("plex_sessions", context={"source": "user"})
        fid = result["flow_id"]
        progressed = asyncio.Event()
        hass.bus.async_listen_once(
            EVENT_DATA_ENTRY_FLOW_PROGRESSED, callback(lambda event: progressed.set())
        )
        result = await flow.async_configure(fid, {"next_step_id": "plex"})
        assert result["type"] == "external"
        assert "fake_code" in result["url"] and "forwardUrl" not in result["url"]
        assert (await flow.async_configure(fid))["type"] == "external"
        await asyncio.wait_for(progressed.wait(), 2)
        result = await flow.async_configure(fid)
        assert result["step_id"] == "connection"
        assert "server_fixture" not in str(result)
        result = await flow.async_configure(fid, {"connection": "0"})
        await hass.async_block_till_done()
        assert result["data"]["token"] == "server_fixture"
        entry = result["result"]
        assert entry.data["url"] == "https://test.plex.direct:32400"
        second = await flow.async_init("plex_sessions", context={"source": "user"})
        await flow.async_configure(second["flow_id"], {"next_step_id": "manual"})
        end = await flow.async_configure(
            second["flow_id"], {"url": BASE, "token": "other"}
        )
        assert end["reason"] == "already_configured"
        await hass.config_entries.async_remove(entry.entry_id)
