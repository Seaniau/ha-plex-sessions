from unittest.mock import patch

from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.plex_sessions.api import Plex
from custom_components.plex_sessions.const import DOMAIN


async def test_structured_details_excluded_from_recorder(
    recorder_mock, hass, enable_custom_integrations
):
    """Keep the live session attribute out of history, even in full mode."""
    from homeassistant.components.recorder.history import get_significant_states
    from homeassistant.util import dt as dt_util
    from pytest_homeassistant_custom_component.components.recorder.common import (
        async_wait_recording_done,
    )

    start = dt_util.utcnow()
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Demo",
        unique_id="demo",
        data={"url": "https://plex.example", "token": "fake", "client_id": "test"},
    )
    entry.add_to_hass(hass)
    hass.config_entries.async_update_entry(entry, options={"exposure": "full"})
    with (
        patch.object(Plex, "identity", return_value=("demo", "Server")),
        patch.object(
            Plex,
            "sessions",
            return_value=[
                (
                    ("1", "2", "3"),
                    None,
                    {
                        "title": "Private title",
                        "user": "Viewer",
                        "state": "playing",
                        "decision": "direct_play",
                    },
                )
            ],
        ),
    ):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
        registry = er.async_get(hass)
        entity_id = registry.async_get_entity_id("sensor", DOMAIN, "demo_details")
        assert hass.states.get(entity_id).attributes["sessions"][0]["user"] == "Viewer"
        await async_wait_recording_done(hass)
        history = await recorder_mock.async_add_executor_job(
            get_significant_states, hass, start, None, [entity_id]
        )
        assert history[entity_id][-1].state == "1"
        assert all("sessions" not in state.attributes for state in history[entity_id])
        hass.config_entries.async_update_entry(entry, options={"exposure": "anonymous"})
        assert await hass.config_entries.async_reload(entry.entry_id)
        assert hass.states.get(entity_id).attributes["sessions"] == [
            {"state": "playing", "decision": "direct_play"}
        ]
        hass.config_entries.async_update_entry(entry, options={"exposure": "off"})
        assert await hass.config_entries.async_reload(entry.entry_id)
        assert registry.async_get(entity_id) is None
        assert hass.states.get(entity_id) is None
        await hass.config_entries.async_remove(entry.entry_id)
