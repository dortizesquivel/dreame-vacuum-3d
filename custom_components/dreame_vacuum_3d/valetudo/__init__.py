"""A Dreame robot reached through Valetudo on the robot itself, instead of the Xiaomi cloud (docs/VALETUDO.md)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_USERNAME
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed, ConfigEntryNotReady
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.storage import Store

from ..const import CONF_AI_TASK, DOMAIN
from ..live_map import MAP_LISTENERS
from . import assist
from .ai import ValetudoAI
from .client import ValetudoAuthError, ValetudoClient, ValetudoError
from .coordinator import ValetudoCoordinator
from .dock import ValetudoDock
from .history import ValetudoHistory
from .live_map import ValetudoLiveMap
from .views import ValetudoViews

PLATFORMS: list[str] = ["vacuum", "sensor", "binary_sensor", "select", "button", "number"]
PRESETS = {
    "fan_speed": "FanSpeedControlCapability",
    "water_grade": "WaterUsageControlCapability",
    "operation_mode": "OperationModeControlCapability",
}


@dataclass
class ValetudoRuntimeData:
    """What a Valetudo entry keeps while it is loaded (the WebSocket reads `map` and `history`)."""

    client: ValetudoClient
    coordinator: ValetudoCoordinator
    map: ValetudoLiveMap
    history: ValetudoHistory
    ai: ValetudoAI
    views: ValetudoViews
    dock: ValetudoDock


def client_for(hass: HomeAssistant, data: dict[str, Any]) -> ValetudoClient:
    return ValetudoClient(
        async_get_clientsession(hass), data[CONF_HOST], data.get(CONF_USERNAME) or None, data.get(CONF_PASSWORD)
    )


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    client = client_for(hass, dict(entry.data))
    try:
        robot = await client.get("/robot") or {}
        capabilities = set(await client.get("/robot/capabilities") or [])
        presets: dict[str, list[str]] = {}
        for preset, capability in PRESETS.items():
            if capability in capabilities:
                presets[preset] = list(await client.get(f"/robot/capabilities/{capability}/presets") or [])
        version = (await client.get("/valetudo/version") or {}).get("release")
    except ValetudoAuthError as err:
        raise ConfigEntryAuthFailed(str(err)) from err
    except ValetudoError as err:
        raise ConfigEntryNotReady(str(err)) from err

    coordinator = ValetudoCoordinator(hass, entry, client, capabilities, presets)
    await coordinator.async_config_entry_first_refresh()

    listeners = hass.data[MAP_LISTENERS].setdefault(entry.entry_id, [])
    views: ValetudoViews | None = None
    live_map = ValetudoLiveMap(
        hass,
        client,
        listeners,
        lambda: coordinator.data.presets.get("operation_mode"),
        room_edits="MapSegmentEditCapability" in capabilities,
        ai_on=lambda: bool(entry.options.get(CONF_AI_TASK)),
        views=lambda: views.stamp if views and views.views else 0,
    )
    history = ValetudoHistory(hass, coordinator, client, lambda: live_map.message, history_store(hass, entry))
    await history.async_load()
    ai = ValetudoAI(hass, entry, coordinator, client, live_map, history, ai_store(hass, entry))
    await ai.async_load()
    views = ValetudoViews(hass, entry, coordinator, client, live_map, views_store(hass, entry))
    await views.async_load()
    dock = ValetudoDock(hass, entry, coordinator, client, lambda: live_map.message)
    entry.runtime_data = ValetudoRuntimeData(client, coordinator, live_map, history, ai, views, dock)

    dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id,
        identifiers={(DOMAIN, str(entry.unique_id))},
        manufacturer=robot.get("manufacturer") or "Dreame",
        model=robot.get("modelName"),
        name=entry.title,
        sw_version=f"Valetudo {version}" if version else None,
        configuration_url=client.base,
    )
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(live_map.start())
    entry.async_on_unload(history.start())
    entry.async_on_unload(live_map.listen(history.on_map))
    entry.async_on_unload(ai.start())
    entry.async_on_unload(views.start())
    entry.async_on_unload(dock.start())
    entry.async_on_unload(assist.register(hass, entry.entry_id, entry.title, ai))

    async def options_changed(_hass: HomeAssistant, _entry: ConfigEntry) -> None:
        # The options are read as they're needed; the map says now whether the AI is on, and the timers' notices
        # follow the AI task and the lead; the AI's look through the camera, and the 3D model's frames, stop when
        # they're turned off.
        live_map.refresh()
        ai.follow_options()
        await ai.read_timers()
        await views.options_changed()

    entry.async_on_unload(entry.add_update_listener(options_changed))
    entry.async_create_background_task(hass, coordinator.run_events(), "dreame_vacuum_3d valetudo state")
    entry.async_on_unload(coordinator.stop)
    return True


def history_store(hass: HomeAssistant, entry: ConfigEntry) -> Store[dict[str, Any]]:
    """Where the cleanings are kept; the cloud backend's history is in a file of the same name."""
    return Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.history")


def ai_store(hass: HomeAssistant, entry: ConfigEntry) -> Store[dict[str, Any]]:
    """What the AI saw (the pictures are beside it, see pictures.py)."""
    return Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.ai")


def views_store(hass: HomeAssistant, entry: ConfigEntry) -> Store[dict[str, Any]]:
    """The frames kept for a 3D model of the house (the pictures are beside the AI's, see pictures.py)."""
    return Store(hass, 1, f"{DOMAIN}.{entry.entry_id}.views")


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
