from unittest.mock import patch

import pytest
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.plex_sessions.api import Plex
from custom_components.plex_sessions.const import DOMAIN


@pytest.fixture(autouse=True)
def custom(enable_custom_integrations):
    pass


def new_entry(key):
    return MockConfigEntry(
        domain=DOMAIN,
        title=key,
        unique_id=key,
        data={"url": "https://plex.example", "token": "fake", "client_id": "test"},
    )


async def test_setup(hass):
    entry = new_entry("one")
    entry.add_to_hass(hass)
    with (
        patch.object(Plex, "identity", return_value=("one", "Server")),
        patch.object(Plex, "sessions", return_value=[]),
    ):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        registry = er.async_get(hass)
        sensors = er.async_entries_for_config_entry(registry, entry.entry_id)
        assert len(sensors) == 7
        assert sum(not s.disabled for s in sensors) == 4
        assert hass.states.get("sensor.plex_sessions_one_active_sessions").state == "0"
        old = entry.runtime_data
        assert await hass.config_entries.async_reload(entry.entry_id)
        assert old.closed and all(t.done() for t in old.tasks)
        await hass.config_entries.async_remove(entry.entry_id)
        assert not er.async_entries_for_config_entry(registry, entry.entry_id)
        assert not hass.data[DOMAIN]["servers"]


async def test_permissions_websocket_art_and_revocation(
    hass,
    hass_client,
    hass_ws_client,
    hass_read_only_access_token,
    hass_read_only_user,
    hass_admin_user,
):
    from homeassistant.components import frontend
    from homeassistant.core import Context
    from homeassistant.exceptions import Unauthorized

    one, two = new_entry("one"), new_entry("two")
    with (
        patch.object(
            Plex, "identity", side_effect=[("one", "A"), ("two", "B"), ("one", "A")]
        ),
        patch.object(
            Plex,
            "sessions",
            side_effect=lambda: [
                (
                    ("k", "r", "s"),
                    "/library/metadata/9/thumb",
                    {"title": "Sky", "state": "playing", "decision": "direct_stream"},
                )
            ],
        ),
        patch.object(Plex, "artwork", return_value=(b"fixture", "image/jpeg")) as art,
    ):
        for entry in (one, two):
            entry.add_to_hass(hass)
            if entry is one:
                hass.config_entries.async_update_entry(
                    entry, options={"users": [hass_read_only_user.id]}
                )
            assert await hass.config_entries.async_setup(entry.entry_id)
        url = hass.data[DOMAIN]["url"]
        assert url in hass.data[frontend.DATA_EXTRA_MODULE_URL].urls

        async def subscribe(client):
            await client.send_json({"id": 1, "type": "plex_sessions/subscribe"})
            assert (await client.receive_json())["success"]
            return (await client.receive_json())["event"]["servers"]

        admin = await hass_ws_client(hass)
        viewer = await hass_ws_client(hass, access_token=hass_read_only_access_token)
        all_servers = await subscribe(admin)
        assert len(all_servers) == 2
        permitted = await subscribe(viewer)
        assert [s["id"] for s in permitted] == [one.entry_id]
        assert "fake" not in str(permitted) and "/library" not in str(permitted)

        def path(server):
            return (
                "/api/plex_sessions/art/"
                + server["id"]
                + "/"
                + server["sessions"][0]["art"]
            )

        auth = await hass_client(hass_read_only_access_token)
        anon = await hass_client(None)
        assert (await anon.get(path(permitted[0]))).status == 401
        assert (await auth.get(path(all_servers[1]))).status == 404
        for _ in range(2):
            response = await auth.get(path(permitted[0]))
            assert (
                response.status == 200
                and "no-store" in response.headers["Cache-Control"]
            )
        assert art.await_count == 1
        assert (await auth.get(url)).status == 200
        with pytest.raises(Unauthorized):
            await hass.services.async_call(
                DOMAIN,
                "get_sessions",
                {"config_entry_id": one.entry_id},
                blocking=True,
                return_response=True,
            )
        response = await hass.services.async_call(
            DOMAIN,
            "get_sessions",
            {"config_entry_id": two.entry_id},
            blocking=True,
            return_response=True,
            context=Context(user_id=hass_admin_user.id),
        )
        assert response["sessions"][0]["title"] == "Sky"
        hass.config_entries.async_update_entry(one, options={})
        assert await hass.config_entries.async_reload(one.entry_id)
        assert (await viewer.receive_json())["event"]["servers"] == []
        assert (await auth.get(path(permitted[0]))).status == 404
        await hass.config_entries.async_remove(one.entry_id)
        assert url in hass.data[frontend.DATA_EXTRA_MODULE_URL].urls
        await hass.config_entries.async_remove(two.entry_id)
        assert url not in hass.data[frontend.DATA_EXTRA_MODULE_URL].urls


async def test_notifications(hass):
    from custom_components.plex_sessions.coordinator import Sessions

    entry = new_entry("example")
    entry.add_to_hass(hass)
    api = Plex(None, entry.data)
    rows = [(("4", "7", "1"), None, {"state": "playing", "position": 0})]
    with patch.object(Plex, "sessions", side_effect=[rows, TimeoutError(), []]):
        c = Sessions(hass, entry, api)
        await c.async_refresh()
        assert c.interval() == 10
        c._connected()
        assert c.interval() == 30
        c.changed.clear()
        c._notification(
            {
                "type": "playing",
                "PlaySessionStateNotification": [
                    {
                        "state": "paused",
                        "ratingKey": "7",
                        "sessionKey": 4,
                        "viewOffset": 5600,
                    }
                ],
            }
        )
        assert c.data[0]["position"] == 5.6 and c.data[0]["state"] == "paused"
        assert not c.changed.is_set()
        c._notification(
            {
                "type": "playing",
                "PlaySessionStateNotification": [{"state": "stopped", "sessionKey": 4}],
            }
        )
        assert c.changed.is_set()
        await c.async_refresh()
        assert not c.last_update_success and c.failures == 1
        await c.async_refresh()
        assert c.last_update_success and not c.data and c.interval() == 120
        await c.stop()


async def test_websocket_dropout_reconciles_and_resubscribes(hass):
    """Run both workers through a socket loss and a missed stop event."""
    import asyncio

    from aiohttp import ClientError

    entry = new_entry("dropout")
    entry.add_to_hass(hass)
    hass.config_entries.async_update_entry(entry, options={"notifications": True})
    drop = asyncio.Event()
    first = asyncio.Event()
    restored = asyncio.Event()
    reconciled = asyncio.Event()
    listeners = 0

    async def listen(connected, notify):
        nonlocal listeners
        listeners += 1
        try:
            connected()
            if not first.is_set():
                first.set()
                await drop.wait()
                raise ClientError
            restored.set()
            await asyncio.Event().wait()
        finally:
            listeners -= 1

    async def sessions():
        if drop.is_set():
            reconciled.set()
            return []
        return [
            (("1", "2", "3"), None, {"state": "playing", "decision": "direct_play"})
        ]

    with (
        patch.object(Plex, "identity", return_value=("dropout", "Server")),
        patch.object(Plex, "sessions", side_effect=sessions),
        patch.object(Plex, "listen", side_effect=listen),
    ):
        assert await hass.config_entries.async_setup(entry.entry_id)
        try:
            c = entry.runtime_data
            await asyncio.wait_for(first.wait(), 2)
            assert c.connected and c.interval() == 30
            drop.set()
            await asyncio.wait_for(reconciled.wait(), 4)
            assert not c.connected and c.interval() == 30 and c.data == []
            await asyncio.wait_for(restored.wait(), 7)
            assert c.connected and c.interval() == 120
            assert listeners == 1 and c.connections == 2
            assert await hass.config_entries.async_reload(entry.entry_id)
            assert c.closed and all(t.done() for t in c.tasks)
            await hass.async_block_till_done()
            assert listeners == 1
        finally:
            await hass.config_entries.async_remove(entry.entry_id)
        assert listeners == 0
