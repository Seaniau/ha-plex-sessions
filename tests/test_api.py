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
