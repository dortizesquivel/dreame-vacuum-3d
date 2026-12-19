"""Select entities for mode, suction, water, auto-empty, mop drying time, mop wash, carpets, the map and each room."""

from __future__ import annotations

from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from enum import IntEnum

from homeassistant.components.select import SelectEntity, SelectEntityDescription
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import BACKEND_VALETUDO, CONF_BACKEND
from .coordinator import DreameDataUpdateCoordinator
from .device.enums import (
    CarpetCleaning,
    CarpetSensitivity,
    CleaningMode,
    MopWashLevel,
    SuctionLevel,
    WaterVolume,
    parse_enum,
)
from .entity import DreameEntity, command
from .live_map import LiveMap
from .maps import SavedMaps
from .rooms import DreameRoomEntity, track_rooms
from .valetudo import entities as valetudo_entities


def _options(enum_cls: type[IntEnum]) -> list[str]:
    return [m.name.lower() for m in enum_cls if m.name != "UNKNOWN"]


@dataclass(frozen=True, kw_only=True)
class DreameSelectEntityDescription(SelectEntityDescription):
    """Select backed by a property (or a custom current/set pair)."""

    current_fn: Callable[[DreameDataUpdateCoordinator], str | None] | None = None
    select_fn: Callable[[DreameDataUpdateCoordinator, str], Awaitable[None]] | None = None
    enum_cls: type[IntEnum] | None = None


async def _set_enum(coordinator: DreameDataUpdateCoordinator, key: str, enum_cls: type[IntEnum], option: str) -> None:
    member = enum_cls[option.upper()]
    await coordinator.device.set(key, member.value)


def _current_enum(coordinator: DreameDataUpdateCoordinator, key: str, enum_cls: type[IntEnum]) -> str | None:
    parsed = parse_enum(enum_cls, coordinator.device.values.get(key))
    if parsed is None or parsed.name == "UNKNOWN":
        return None
    return parsed.name.lower()


def _cleaning_mode_option(coordinator: DreameDataUpdateCoordinator) -> str | None:
    mode = coordinator.device.cleaning_mode()
    if mode is None:
        return None
    try:
        return CleaningMode(mode).name.lower()
    except ValueError:
        return None


SELECTS: tuple[DreameSelectEntityDescription, ...] = (
    DreameSelectEntityDescription(
        key="cleaning_mode",
        options=_options(CleaningMode),
        current_fn=_cleaning_mode_option,
        select_fn=lambda c, option: c.device.set_cleaning_mode(CleaningMode[option.upper()].value),
    ),
    DreameSelectEntityDescription(
        key="suction_level",
        options=_options(SuctionLevel),
        enum_cls=SuctionLevel,
    ),
    DreameSelectEntityDescription(
        key="water_volume",
        options=_options(WaterVolume),
        enum_cls=WaterVolume,
    ),
    DreameSelectEntityDescription(
        key="auto_empty_frequency",
        options=["1", "2", "3"],
        entity_category=EntityCategory.CONFIG,
        current_fn=lambda c: (
            str(v) if isinstance((v := c.device.values.get("auto_empty_frequency")), int) and 1 <= v <= 3 else None
        ),
        select_fn=lambda c, option: c.device.set("auto_empty_frequency", int(option)),
    ),
    DreameSelectEntityDescription(
        key="drying_time",
        options=["2", "3", "4"],
        entity_category=EntityCategory.CONFIG,
        current_fn=lambda c: (
            str(v) if isinstance((v := c.device.values.get("drying_time")), int) and 2 <= v <= 4 else None
        ),
        select_fn=lambda c, option: c.device.set("drying_time", int(option)),
    ),
    DreameSelectEntityDescription(
        key="mop_wash_level",
        options=_options(MopWashLevel),
        enum_cls=MopWashLevel,
        entity_category=EntityCategory.CONFIG,
    ),
    DreameSelectEntityDescription(
        key="carpet_sensitivity",
        options=_options(CarpetSensitivity),
        enum_cls=CarpetSensitivity,
        entity_category=EntityCategory.CONFIG,
    ),
    DreameSelectEntityDescription(
        key="carpet_cleaning",
        options=_options(CarpetCleaning),
        enum_cls=CarpetCleaning,
        entity_category=EntityCategory.CONFIG,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up selects for available properties."""
    if entry.data.get(CONF_BACKEND) == BACKEND_VALETUDO:
        await valetudo_entities.async_setup_platform(hass, entry, async_add_entities, "select")
        return
    coordinator: DreameDataUpdateCoordinator = entry.runtime_data.coordinator
    available = coordinator.device.available
    async_add_entities(
        DreameSelectEntity(coordinator, description) for description in SELECTS if description.key in available
    )
    if "map_list" in available and "update_map_data" in coordinator.device.caps.actions:
        async_add_entities([DreameMapSelect(coordinator, entry.runtime_data.maps)])

    # Each room's own suction, water and passes, when the robot keeps them (customized cleaning).
    if "customized_cleaning" in available and "update_map_data" in coordinator.device.caps.actions:
        live_map: LiveMap = entry.runtime_data.map
        track_rooms(
            entry,
            async_add_entities,
            lambda map_id, room: [
                DreameRoomSelect(coordinator, live_map, map_id, room, setting) for setting in ROOM_SETTINGS
            ],
        )


class DreameSelectEntity(DreameEntity, SelectEntity):
    """Select for one Dreame setting."""

    entity_description: DreameSelectEntityDescription

    def __init__(
        self,
        coordinator: DreameDataUpdateCoordinator,
        description: DreameSelectEntityDescription,
    ) -> None:
        super().__init__(coordinator, description)
        self._attr_current_option = self._read()

    @callback
    def _handle_coordinator_update(self) -> None:
        self._attr_current_option = self._read()
        super()._handle_coordinator_update()

    def _read(self) -> str | None:
        description = self.entity_description
        if description.current_fn is not None:
            return description.current_fn(self.coordinator)
        if description.enum_cls is not None:
            return _current_enum(self.coordinator, description.key, description.enum_cls)
        return None

    @command
    async def async_select_option(self, option: str) -> None:
        description = self.entity_description
        if description.select_fn is not None:
            await description.select_fn(self.coordinator, option)
        elif description.enum_cls is not None:
            await _set_enum(self.coordinator, description.key, description.enum_cls, option)
        else:
            raise HomeAssistantError(f"cannot set {description.key}")
        self._attr_current_option = option
        self.async_write_ha_state()
        await self.coordinator.async_request_refresh()


class DreameMapSelect(DreameEntity, SelectEntity):
    """Which saved map (floor) the robot uses, by name."""

    entity_description: SelectEntityDescription

    def __init__(self, coordinator: DreameDataUpdateCoordinator, maps: SavedMaps) -> None:
        super().__init__(coordinator, SelectEntityDescription(key="selected_map"))
        self._maps = maps

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(self._maps.listen(self.async_write_ha_state))

    def _labels(self) -> dict[str, int]:
        labels: dict[str, int] = {}
        for map_id in sorted(self._maps.maps):
            label = self._maps.name(map_id)
            labels[label if label not in labels else f"{label} (#{map_id})"] = map_id
        return labels

    @property
    def available(self) -> bool:
        return super().available and bool(self._maps.maps)

    @property
    def options(self) -> list[str]:
        return list(self._labels())

    @property
    def current_option(self) -> str | None:
        return next((label for label, i in self._labels().items() if i == self._maps.current), None)

    @property
    def extra_state_attributes(self) -> dict[str, object]:
        return {
            "maps": {str(i): self._maps.maps[i] for i in sorted(self._maps.maps)},
            "map_id": self._maps.current,
            "backups": {str(i): len(c) for i, c in sorted(self._maps.recovery.items())},
        }

    @command
    async def async_select_option(self, option: str) -> None:
        map_id = self._labels()[option]
        await self.device.select_map(map_id)
        self._maps.current = map_id
        self.async_write_ha_state()
        self.coordinator.config_entry.runtime_data.map.refresh_soon()
        await self.coordinator.async_request_refresh()


# Room setting → (its options, the value of each).
ROOM_SETTINGS: dict[str, dict[str, int]] = {
    "suction": {m.name.lower(): m.value for m in SuctionLevel if m is not SuctionLevel.UNKNOWN},
    "water": {m.name.lower(): m.value for m in WaterVolume if m is not WaterVolume.UNKNOWN},
    "repeats": {"1": 1, "2": 2, "3": 3},
}


class DreameRoomSelect(DreameRoomEntity, SelectEntity):
    """One of a room's own settings: the robot uses them when it cleans the room, with customized cleaning on."""

    entity_description: SelectEntityDescription

    def __init__(
        self, coordinator: DreameDataUpdateCoordinator, live_map: LiveMap, map_id: int, room: str, setting: str
    ) -> None:
        description = SelectEntityDescription(
            key=f"room_{map_id}_{room}_{setting}",
            translation_key=f"room_{setting}",
            entity_category=EntityCategory.CONFIG,
        )
        super().__init__(coordinator, live_map, map_id, room, description)
        self._setting = setting
        self._attr_options = list(ROOM_SETTINGS[setting])

    @property
    def available(self) -> bool:
        room = self._map.rooms.get(self._room)
        return super().available and room is not None and self._setting in room

    @property
    def current_option(self) -> str | None:
        value = (self._map.rooms.get(self._room) or {}).get(self._setting)
        return next((o for o, v in ROOM_SETTINGS[self._setting].items() if v == value), None)

    @command
    async def async_select_option(self, option: str) -> None:
        # The robot takes every room's settings at once: the others as the map has them.
        rooms = {
            int(room): (meta["suction"], meta["water"], meta["repeats"])
            for room, meta in self._map.rooms.items()
            if all(k in meta for k in ROOM_SETTINGS)
        }
        current = dict(zip(ROOM_SETTINGS, rooms[int(self._room)], strict=True))
        current[self._setting] = ROOM_SETTINGS[self._setting][option]
        rooms[int(self._room)] = (current["suction"], current["water"], current["repeats"])
        await self.device.set_custom_cleaning(rooms)
        self._map.set_room_settings(self._room, current)
        self._map.refresh_soon()
