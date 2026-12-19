"""No raw config, session data, server identity, names or network addresses."""


async def async_get_config_entry_diagnostics(hass, entry):
    c = entry.runtime_data
    return {
        "connected": c.connected,
        "notification_connections": c.connections,
        "events": c.events,
        "refreshes": c.refreshes,
        "consecutive_failures": c.failures,
        "interval_seconds": c.interval(),
        "available": c.last_update_success,
        "cached_images": len(c.cache),
    }
