"""Diagnostics dump for supporting new models (redacted entry + raw MIoT props)."""

from __future__ import annotations

from typing import Any

from homeassistant.components.diagnostics import REDACTED, async_redact_data
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import (
    CONF_HOST,
    CONF_MAC,
    CONF_PASSWORD,
    CONF_TOKEN,
    CONF_USERNAME,
)
from homeassistant.core import HomeAssistant

from .const import BACKEND_VALETUDO, CONF_AI_NOTIFY, CONF_AUTH, CONF_BACKEND, CONF_DID

# Keys stripped from the config entry (and nested auth) before export.
TO_REDACT = {
    CONF_PASSWORD,
    CONF_AUTH,
    CONF_TOKEN,
    CONF_DID,
    CONF_MAC,
    CONF_HOST,
    CONF_USERNAME,
    "unique_id",  # config entry unique_id is the cloud did
    "ssecurity",
    "service_token",
    "pass_token",
    "user_id",
    "client_id",
    CONF_AI_NOTIFY,  # mobile_app_<whose phone>
}


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    """Return redacted entry data and raw MIoT properties (no serial_number)."""
    if entry.data.get(CONF_BACKEND) == BACKEND_VALETUDO:
        coordinator = entry.runtime_data.coordinator
        message = entry.runtime_data.map.message or {}
        return {
            "entry": async_redact_data(entry.as_dict(), TO_REDACT),
            "backend": BACKEND_VALETUDO,
            "capabilities": sorted(coordinator.capabilities),
            "presets": coordinator.presets,
            "state": {
                "status": coordinator.data.status,
                "flag": coordinator.data.flag,
                "dock": coordinator.data.dock,
                "presets": coordinator.data.presets,
                "attachments": coordinator.data.attachments,
            },
            # The map's size and room count, without positions or room names.
            "map": {"grid": message.get("grid"), "rooms": len(message.get("rooms") or {})},
        }
    device = entry.runtime_data.coordinator.device
    # Map object names (6.8, 6.9) carry "<user id>/<did>/..." inside the value.
    private = [str(v) for v in (entry.data.get(CONF_DID), (entry.data.get(CONF_AUTH) or {}).get("user_id")) if v]
    properties: dict[str, Any] = {}
    for key, value in sorted(device.values.items()):
        if key == "serial_number":
            continue
        prop = device.caps.properties.get(key)
        if prop is None:
            continue
        siid, piid = prop
        if isinstance(value, str):
            for secret in private:
                value = value.replace(secret, REDACTED)
        properties[f"{siid}.{piid}"] = value

    return {
        "entry": async_redact_data(entry.as_dict(), TO_REDACT),
        "channel": device.channel,
        "model": device.caps.model,
        "tested": device.caps.tested,
        "available": sorted(k for k in device.available if k != "serial_number"),
        "properties": properties,
        # Map frames' grids, commonest cell values and data keys, without positions: to support a model's frames.
        "map_frames": entry.runtime_data.map.last_frames,
    }
