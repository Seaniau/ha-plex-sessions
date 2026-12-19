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
