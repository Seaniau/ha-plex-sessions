"""Boot local HA with synthetic Plex data and no persistent configuration."""

import asyncio
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from homeassistant import bootstrap, core, loader
from homeassistant.const import __version__


async def run(directory):
    hass = core.HomeAssistant(directory)
    loader.async_setup(hass)
    hass.config.skip_pip = True
    try:
        assert await bootstrap.async_from_config_dict(
            {
                "homeassistant": {
                    "name": "Local test",
                    "country": "GB",
                    "time_zone": "Europe/London",
                    "unit_system": "metric",
                    "latitude": 51.5,
                    "longitude": 0,
                    "elevation": 0,
                },
                "http": {"server_host": "127.0.0.1", "server_port": 18129},
                "frontend": {},
            },
            hass,
        )
        from custom_components.plex_sessions.api import Plex

        flow = hass.config_entries.flow
        with (
            patch.object(Plex, "identity", return_value=("test", "Demo")),
            patch.object(
                Plex,
                "sessions",
                return_value=[
                    (
                        ("sid", "media", "session"),
                        None,
                        {"state": "playing", "decision": "direct_play"},
                    )
                ],
            ),
        ):
            result = await flow.async_init("plex_sessions", context={"source": "user"})
            result = await flow.async_configure(
                result["flow_id"], {"next_step_id": "manual"}
            )
            result = await flow.async_configure(
                result["flow_id"], {"url": "https://plex.example", "token": "fixture"}
            )
            assert result["type"] == "create_entry", result["type"]
            await hass.async_block_till_done()
            entry = result["result"]
            sensor = "sensor.plex_sessions_demo_playing"
            assert hass.states.get(sensor).state == "1"
            assert await hass.config_entries.async_reload(entry.entry_id)
            await hass.config_entries.async_remove(entry.entry_id)
            assert hass.states.get(sensor) is None
            print(f"Core {__version__} setup, state, reload and removal passed")
    finally:
        await hass.async_stop(force=True)


if __name__ == "__main__":
    with TemporaryDirectory(dir=".") as root:
        Path(root, "custom_components").symlink_to(Path("custom_components").resolve())
        asyncio.run(run(str(Path(root).resolve())))
