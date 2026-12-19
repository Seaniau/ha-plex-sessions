"""One device per server. Viewing details are opt-in and excluded from history."""

from homeassistant.components.sensor import SensorEntity
from homeassistant.core import callback
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .models import aggregate, structured

NAMES = {
    "active": "Active sessions",
    "playing": "Playing",
    "paused": "Paused",
    "transcode": "Transcoding",
    "direct_play": "Direct Play",
    "direct_stream": "Direct Stream",
    "bandwidth": "Estimated bandwidth",
    "details": "Session details",
}


async def async_setup_entry(hass, entry, async_add_entities):
    rows = [Metric(entry.runtime_data, k) for k in NAMES if k != "details"]
    if entry.options.get("exposure", "off") in ("anonymous", "full"):
        rows.append(Metric(entry.runtime_data, "details"))
    else:
        registry = er.async_get(hass)
        if old := registry.async_get_entity_id(
            "sensor", DOMAIN, f"{entry.unique_id}_details"
        ):
            registry.async_remove(old)
    async_add_entities(rows)


class Metric(CoordinatorEntity, SensorEntity):
    _attr_has_entity_name = True
    _attr_icon = "mdi:plex"
    _unrecorded_attributes = frozenset({"sessions"})

    def __init__(self, coordinator, key):
        super().__init__(coordinator)
        entry = coordinator.entry
        self.key = key
        self._attr_name = NAMES[key]
        self._attr_unique_id = f"{entry.unique_id}_{key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.unique_id)},
            name=f"Plex Sessions {entry.title}",
            manufacturer="Plex",
            model="Media Server",
        )
        self._attr_entity_registry_enabled_default = key not in (
            "direct_play",
            "direct_stream",
            "bandwidth",
        )
        if key == "bandwidth":
            self._attr_native_unit_of_measurement = "Mbit/s"
        self.last_snapshot = None
        self._compute()

    def _compute(self):
        rows = self.coordinator.data or []
        if self.key == "details":
            self._attr_native_value = len(rows)
            self._attr_extra_state_attributes = {
                "sessions": structured(
                    rows, self.coordinator.entry.options.get("exposure")
                )
            }
        else:
            self._attr_native_value = aggregate(rows)[self.key]

    @callback
    def _handle_coordinator_update(self):
        if self.key == "details":
            signature = (
                self.available,
                self.coordinator.last_success,
                [(r["id"], r["state"]) for r in self.coordinator.data or []],
            )
            if signature == self.last_snapshot:
                return
            self.last_snapshot = signature
        self._compute()
        if not self.available:
            self._attr_extra_state_attributes = {}
        self.async_write_ha_state()
