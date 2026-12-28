"""The entities of a robot reached through Valetudo.

Only what the 3D card reads, under the translation keys it looks for (the card's `_related`), with the
values the cloud backend's entities use, so the card and its translations work unchanged.
"""

from __future__ import annotations

from collections.abc import Callable, Coroutine
from functools import wraps
from typing import Any

from homeassistant.components.binary_sensor import BinarySensorEntity, BinarySensorEntityDescription
from homeassistant.components.button import ButtonEntity, ButtonEntityDescription
from homeassistant.components.number import NumberEntity, NumberEntityDescription, NumberMode
from homeassistant.components.select import SelectEntity, SelectEntityDescription
from homeassistant.components.sensor import SensorDeviceClass, SensorEntity, SensorEntityDescription
from homeassistant.components.vacuum import StateVacuumEntity, VacuumActivity, VacuumEntityFeature
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import PERCENTAGE, EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import EntityDescription
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from ..const import DOMAIN
from .client import ValetudoError
from .convert import line_points, rect_points, to_valetudo
from .coordinator import ValetudoCoordinator
from .dock import WASH, ValetudoDock
from .voice import install as install_voice_pack

CAP = "/robot/capabilities/"
RESTRICTIONS = "CombinedVirtualRestrictionsCapability"
SEGMENT_EDIT = "MapSegmentEditCapability"
SPOT_HALF = 750  # mm: a spot clean is a 1.5 m square around the point, like the robot's own spot clean

# Valetudo preset ↔ the cloud backend's option names (so the card's labels and translations apply).
FAN = {"low": "quiet", "medium": "standard", "high": "strong", "max": "turbo"}
MODE = {"vacuum": "sweeping", "mop": "mopping", "vacuum_and_mop": "sweeping_and_mopping"}
WATER = {"low": "low", "medium": "medium", "high": "high"}
# The cloud backend's service levels: suction 0-3 (quiet…turbo), water 1-3 (low…high).
SUCTION_LEVELS = ("low", "medium", "high", "max")
WATER_LEVELS = {1: "low", 2: "medium", 3: "high"}

ACTIVITY = {
    "cleaning": VacuumActivity.CLEANING,
    "moving": VacuumActivity.CLEANING,
    "manual_control": VacuumActivity.CLEANING,
    "docked": VacuumActivity.DOCKED,
    "returning": VacuumActivity.RETURNING,
    "paused": VacuumActivity.PAUSED,
    "error": VacuumActivity.ERROR,
    "idle": VacuumActivity.IDLE,
}
STATES = [
    "sweeping",
    "mopping",
    "sweeping_and_mopping",
    "idle",
    "paused",
    "error",
    "returning",
    "charging",
    "charging_completed",
    "auto_emptying",
    "washing",
    "drying",
]


def command[**P, R](func: Callable[P, Coroutine[Any, Any, R]]) -> Callable[P, Coroutine[Any, Any, R]]:
    """A command Valetudo rejects or doesn't answer, as a readable error."""

    @wraps(func)
    async def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        try:
            return await func(*args, **kwargs)
        except ValetudoError as err:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="command_failed",
                translation_placeholders={"error": str(err)},
            ) from err

    return wrapper


def unsupported(what: str) -> HomeAssistantError:
    return HomeAssistantError(
        translation_domain=DOMAIN,
        translation_key="valetudo_unsupported",
        translation_placeholders={"what": what},
    )


def dreame_state(coordinator: ValetudoCoordinator) -> str:
    """The robot's state under the cloud backend's state names."""
    s = coordinator.data
    if s.status == "error":
        return "error"
    if s.status in ("cleaning", "moving", "manual_control"):
        return MODE.get(s.presets.get("operation_mode", "vacuum"), "sweeping")
    if s.status == "docked":
        if s.dock == "emptying":
            return "auto_emptying"
        if s.dock == "cleaning":
            return "washing"
        if s.dock == "drying":
            return "drying"
        return "charging" if s.battery_flag == "charging" else "charging_completed"
    return s.status if s.status in ("returning", "paused") else "idle"


class ValetudoEntity(CoordinatorEntity[ValetudoCoordinator]):
    """Unique id and device from Valetudo's system id; translation key from the description."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: ValetudoCoordinator, description: EntityDescription) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        system_id = coordinator.system_id
        self._attr_unique_id = f"{system_id}_{description.key}"
        self._attr_translation_key = description.translation_key or description.key
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, system_id)})

    @property
    def client(self):
        return self.coordinator.client

    async def _set_preset(self, capability: str, name: str) -> None:
        await self.client.put(f"{CAP}{capability}/preset", {"name": name})
        await self.coordinator.async_request_refresh()


class ValetudoVacuum(ValetudoEntity, StateVacuumEntity):
    """The robot: state, battery, and the commands and services the card uses."""

    def __init__(self, coordinator: ValetudoCoordinator) -> None:
        super().__init__(coordinator, EntityDescription(key="vacuum", name=None))
        features = (
            VacuumEntityFeature.STATE
            | VacuumEntityFeature.START
            | VacuumEntityFeature.PAUSE
            | VacuumEntityFeature.STOP
            | VacuumEntityFeature.RETURN_HOME
        )
        if "LocateCapability" in coordinator.capabilities:
            features |= VacuumEntityFeature.LOCATE
        if coordinator.presets.get("fan_speed"):
            features |= VacuumEntityFeature.FAN_SPEED
            self._attr_fan_speed_list = [FAN.get(p, p) for p in coordinator.presets["fan_speed"]]
        self._attr_supported_features = features

    @property
    def activity(self) -> VacuumActivity:
        return ACTIVITY.get(self.coordinator.data.status, VacuumActivity.IDLE)

    @property
    def fan_speed(self) -> str | None:
        value = self.coordinator.data.presets.get("fan_speed")
        return FAN.get(value, value) if value else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        data = self.coordinator.data
        return {"battery_level": data.battery, "status": dreame_state(self.coordinator)}

    async def _basic(self, action: str) -> None:
        await self.client.put(f"{CAP}BasicControlCapability", {"action": action})
        await self.coordinator.async_request_refresh()

    @command
    async def async_start(self) -> None:
        await self._basic("start")

    @command
    async def async_pause(self) -> None:
        await self._basic("pause")

    @command
    async def async_stop(self, **kwargs: Any) -> None:
        await self._basic("stop")

    @command
    async def async_return_to_base(self, **kwargs: Any) -> None:
        await self._basic("home")

    @command
    async def async_locate(self, **kwargs: Any) -> None:
        await self.client.put(f"{CAP}LocateCapability", {"action": "locate"})

    @command
    async def async_set_fan_speed(self, fan_speed: str, **kwargs: Any) -> None:
        reverse = {v: k for k, v in FAN.items()}
        await self._set_preset("FanSpeedControlCapability", reverse.get(fan_speed, fan_speed))

    async def _levels(self, suction_level: Any, water_volume: Any) -> None:
        """The cloud services' optional levels, set as presets before the cleaning starts."""
        suction = _first(suction_level)
        if suction is not None and 0 <= suction < len(SUCTION_LEVELS):
            await self.client.put(f"{CAP}FanSpeedControlCapability/preset", {"name": SUCTION_LEVELS[suction]})
        water = _first(water_volume)
        if water in WATER_LEVELS and "WaterUsageControlCapability" in self.coordinator.capabilities:
            await self.client.put(f"{CAP}WaterUsageControlCapability/preset", {"name": WATER_LEVELS[water]})

    @command
    async def async_clean_segment(
        self,
        segments: int | list[int],
        repeats: int | list[int] = 1,
        suction_level: int | list[int] | str | None = None,
        water_volume: int | list[int] | str | None = None,
    ) -> None:
        ids = [segments] if isinstance(segments, int) else list(segments)
        await self._levels(suction_level, water_volume)
        await self.client.put(
            f"{CAP}MapSegmentationCapability",
            {
                "action": "start_segment_action",
                "segment_ids": [str(i) for i in ids],
                "iterations": _iterations(repeats),
                "customOrder": True,
            },
        )
        await self.coordinator.async_request_refresh()

    @command
    async def async_clean_zone(
        self,
        zone: list[int] | list[list[int]],
        repeats: int | list[int] = 1,
        suction_level: int | list[int] | str | None = None,
        water_volume: int | list[int] | str | None = None,
    ) -> None:
        zones = [zone] if zone and isinstance(zone[0], int) else zone
        await self._levels(suction_level, water_volume)
        await self._zones([list(z) for z in zones], repeats)  # type: ignore[arg-type]

    @command
    async def async_clean_spot_points(
        self,
        points: list[int] | list[list[int]],
        repeats: int | list[int] = 1,
        suction_level: int | list[int] | str | None = None,
        water_volume: int | list[int] | str | None = None,
    ) -> None:
        pts = [points] if points and isinstance(points[0], int) else points
        await self._levels(suction_level, water_volume)
        await self._zones(
            [[x - SPOT_HALF, y - SPOT_HALF, x + SPOT_HALF, y + SPOT_HALF] for x, y in pts],  # type: ignore[misc]
            repeats,
        )

    async def _zones(self, zones: list[list[int]], repeats: Any) -> None:
        if "ZoneCleaningCapability" not in self.coordinator.capabilities:
            raise unsupported("zone cleaning")
        body = [{"points": rect_points(*z)} for z in zones]
        await self.client.put(
            f"{CAP}ZoneCleaningCapability", {"action": "clean", "zones": body, "iterations": _iterations(repeats)}
        )
        await self.coordinator.async_request_refresh()

    @command
    async def async_goto(self, x: int, y: int) -> None:
        if "GoToLocationCapability" not in self.coordinator.capabilities:
            raise unsupported("go to a point")
        await self.client.put(f"{CAP}GoToLocationCapability", {"action": "goto", "coordinates": to_valetudo(x, y)})
        await self.coordinator.async_request_refresh()

    @command
    async def async_start_mapping(self) -> None:
        if "MappingPassCapability" not in self.coordinator.capabilities:
            raise unsupported("a mapping pass")
        await self.client.put(f"{CAP}MappingPassCapability", {"action": "start_mapping"})

    async def async_start_fast_mapping(self) -> None:
        await self.async_start_mapping()

    @command
    async def async_rename_segment(self, segment_id: int, segment_name: str) -> None:
        await self.client.put(
            f"{CAP}MapSegmentRenameCapability",
            {"action": "rename_segment", "segment_id": str(segment_id), "name": segment_name},
        )

    async def async_ai_pick_up(self, notify: bool = True) -> dict[str, Any]:
        """What the AI saw lying on the floor, to pick up before the robot cleans; told too, unless notify is off."""
        entry = self.coordinator.config_entry
        ai = entry.runtime_data.ai if entry else None
        if ai is None or not ai.task:
            raise HomeAssistantError(translation_domain=DOMAIN, translation_key="ai_off")
        return await ai.pick_up_notice(tell=notify)

    @command
    async def async_merge_segments(self, segments: list[int]) -> None:
        """Join two rooms that touch into one: the first keeps its id and name."""
        if SEGMENT_EDIT not in self.coordinator.capabilities:
            raise unsupported("merging rooms")
        a, b = segments
        await self.client.put(
            f"{CAP}{SEGMENT_EDIT}", {"action": "join_segments", "segment_a_id": str(a), "segment_b_id": str(b)}
        )

    @command
    async def async_split_segments(self, segment: int, line: list[int]) -> None:
        """Split a room in two along a line, given in the map's mm, across it from wall to wall."""
        if SEGMENT_EDIT not in self.coordinator.capabilities:
            raise unsupported("splitting rooms")
        ends = line_points(*line)
        await self.client.put(f"{CAP}{SEGMENT_EDIT}", {"action": "split_segment", "segment_id": str(segment), **ends})

    @command
    async def async_set_restricted_zone(
        self,
        walls: list[list[int]] | None = None,
        zones: list[list[int]] | None = None,
        no_mops: list[list[int]] | None = None,
    ) -> None:
        """Each list given replaces the robot's of that kind; one left out stays as it is."""
        if RESTRICTIONS not in self.coordinator.capabilities:
            raise unsupported("no-go zones and virtual walls")
        now: dict[str, Any] = {"virtualWalls": [], "restrictedZones": []}
        if walls is None or zones is None or no_mops is None:
            now = await self.client.get(f"{CAP}{RESTRICTIONS}")
        kept = {"regular": zones is None, "mop": no_mops is None}
        body = {
            "virtualWalls": (
                [{"points": line_points(*w)} for w in walls] if walls is not None else now.get("virtualWalls", [])
            ),
            "restrictedZones": [z for z in now.get("restrictedZones", []) if kept.get(z.get("type"), False)]
            + [{"points": rect_points(*z), "type": "regular"} for z in zones or []]
            + [{"points": rect_points(*z), "type": "mop"} for z in no_mops or []],
        }
        await self.client.put(f"{CAP}{RESTRICTIONS}", body)

    @command
    async def async_install_voice_pack(
        self, language: str, url: str | None = None, file: str | None = None, md5: str | None = None
    ) -> None:
        if "VoicePackManagementCapability" not in self.coordinator.capabilities:
            raise unsupported("voice packs")
        await install_voice_pack(self.hass, self.client, language=language, url=url, file=file, md5=md5)
        await self.coordinator.async_request_refresh()

    # The cloud backend's other services have no Valetudo counterpart (yet).
    async def async_remote_control_move_step(self, **kwargs: Any) -> None:
        raise unsupported("remote control")

    async def async_select_map(self, **kwargs: Any) -> None:
        raise unsupported("several maps")

    async def async_reset_consumable(self, **kwargs: Any) -> None:
        raise unsupported("resetting consumables here (use Valetudo)")

    async def async_request_map(self, **kwargs: Any) -> None:
        raise unsupported("requesting the map (Valetudo sends it by itself)")

    async def async_set_cleaning_sequence(self, **kwargs: Any) -> None:
        raise unsupported("a cleaning sequence")

    async def async_set_custom_cleaning(self, **kwargs: Any) -> None:
        raise unsupported("per-room settings")

    async def async_rename_map(self, **kwargs: Any) -> None:
        raise unsupported("several maps")

    async def async_delete_map(self, **kwargs: Any) -> None:
        raise unsupported("several maps")

    async def async_backup_map(self, **kwargs: Any) -> None:
        raise unsupported("map backups")

    async def async_restore_map(self, **kwargs: Any) -> None:
        raise unsupported("map backups")

    async def async_set_obstacle_ignore(self, **kwargs: Any) -> None:
        raise unsupported("ignoring obstacles")

    async def async_dock_action(self, **kwargs: Any) -> None:
        raise unsupported("dock actions here (use the buttons)")


def _first(value: Any) -> int | None:
    if isinstance(value, list):
        value = value[0] if value else None
    if value is None or value == "":
        return None
    try:
        return int(value)
    except TypeError, ValueError:
        return None


def _iterations(repeats: Any) -> int:
    n = _first(repeats) or 1
    return max(1, min(n, 4))


class ValetudoStateSensor(ValetudoEntity, SensorEntity):
    """`state`: what the robot does, under the cloud backend's names (the card's badges)."""

    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATES

    @property
    def native_value(self) -> str:
        return dreame_state(self.coordinator)


class ValetudoErrorSensor(ValetudoEntity, SensorEntity):
    """`error`: `no_error`, or Valetudo's message."""

    @property
    def native_value(self) -> str:
        data = self.coordinator.data
        return data.error or ("error" if data.status == "error" else "no_error")


class ValetudoVoiceLanguageSensor(ValetudoEntity, SensorEntity):
    """`voice_language`: the language the robot speaks in (`en`, `zh`, or an installed pack's, like `es`)."""

    _attr_entity_category = EntityCategory.DIAGNOSTIC

    @property
    def native_value(self) -> str | None:
        return self.coordinator.data.language


class ValetudoVolume(ValetudoEntity, NumberEntity):
    """`volume`: how loud the robot speaks, 0-100 %."""

    def __init__(self, coordinator: ValetudoCoordinator) -> None:
        super().__init__(
            coordinator,
            NumberEntityDescription(
                key="volume",
                native_min_value=0,
                native_max_value=100,
                native_step=1,
                mode=NumberMode.SLIDER,
                native_unit_of_measurement=PERCENTAGE,
                entity_category=EntityCategory.CONFIG,
            ),
        )

    @property
    def native_value(self) -> float | None:
        return self.coordinator.data.volume

    @command
    async def async_set_native_value(self, value: float) -> None:
        await self.client.put(f"{CAP}SpeakerVolumeControlCapability", {"action": "set_volume", "value": int(value)})
        self.coordinator.data.volume = int(value)
        self.async_write_ha_state()


class ValetudoPresetSelect(ValetudoEntity, SelectEntity):
    """A Valetudo preset (fan speed, water grade, operation mode) under the cloud backend's option names."""

    def __init__(
        self, coordinator: ValetudoCoordinator, key: str, preset: str, capability: str, names: dict[str, str]
    ) -> None:
        super().__init__(coordinator, SelectEntityDescription(key=key))
        self._preset = preset
        self._capability = capability
        self._names = names
        self._attr_options = [names.get(p, p) for p in coordinator.presets.get(preset, [])]

    @property
    def current_option(self) -> str | None:
        value = self.coordinator.data.presets.get(self._preset)
        return self._names.get(value, value) if value else None

    @command
    async def async_select_option(self, option: str) -> None:
        reverse = {v: k for k, v in self._names.items()}
        await self._set_preset(self._capability, reverse.get(option, option))


class ValetudoMopAttached(ValetudoEntity, BinarySensorEntity):
    @property
    def is_on(self) -> bool | None:
        return self.coordinator.data.attachments.get("mop")


class ValetudoDockButton(ValetudoEntity, ButtonEntity):
    """A one-shot action: empty the dust bin, dry the mop, stop washing it, or play the speaker's test sound."""

    def __init__(self, coordinator: ValetudoCoordinator, key: str, capability: str, body: dict[str, str]) -> None:
        super().__init__(coordinator, ButtonEntityDescription(key=key))
        self._capability = capability
        self._body = body

    @command
    async def async_press(self) -> None:
        await self.client.put(f"{CAP}{self._capability}", self._body)
        await self.coordinator.async_request_refresh()


class ValetudoWashButton(ValetudoEntity, ButtonEntity):
    """Wash the mop: closes a pending job first, and fails if the dock doesn't start."""

    def __init__(self, coordinator: ValetudoCoordinator, dock: ValetudoDock) -> None:
        super().__init__(coordinator, ButtonEntityDescription(key="wash_mop"))
        self._dock = dock

    @command
    async def async_press(self) -> None:
        await self._dock.wash()


# Each platform's entities, by platform name; `async_setup_platform` is called from the platform modules.
def _entities(platform: str, coordinator: ValetudoCoordinator, dock: ValetudoDock) -> list[Any]:
    caps = coordinator.capabilities
    if platform == "vacuum":
        return [ValetudoVacuum(coordinator)]
    if platform == "sensor":
        sensors: list[Any] = [
            ValetudoStateSensor(coordinator, SensorEntityDescription(key="state")),
            ValetudoErrorSensor(coordinator, SensorEntityDescription(key="error")),
        ]
        if "VoicePackManagementCapability" in caps:
            sensors.append(ValetudoVoiceLanguageSensor(coordinator, SensorEntityDescription(key="voice_language")))
        return sensors
    if platform == "number":
        return [ValetudoVolume(coordinator)] if "SpeakerVolumeControlCapability" in caps else []
    if platform == "select":
        selects = (
            ("cleaning_mode", "operation_mode", "OperationModeControlCapability", MODE),
            ("suction_level", "fan_speed", "FanSpeedControlCapability", FAN),
            ("water_volume", "water_grade", "WaterUsageControlCapability", WATER),
        )
        return [
            ValetudoPresetSelect(coordinator, key, preset, cap, names)
            for key, preset, cap, names in selects
            if cap in caps and coordinator.presets.get(preset)
        ]
    if platform == "binary_sensor":
        return (
            [ValetudoMopAttached(coordinator, BinarySensorEntityDescription(key="mop_attached"))]
            if "mop" in coordinator.data.attachments
            else []
        )
    if platform == "button":
        buttons = (
            ("empty", "AutoEmptyDockManualTriggerCapability", {"action": "trigger"}),
            ("stop_washing", WASH, {"action": "stop"}),
            ("dry_mop", "MopDockDryManualTriggerCapability", {"action": "start"}),
            ("stop_drying", "MopDockDryManualTriggerCapability", {"action": "stop"}),
            ("test_speaker", "SpeakerTestCapability", {"action": "play_test_sound"}),
        )
        wash = [ValetudoWashButton(coordinator, dock)] if WASH in caps else []
        return [*wash, *(ValetudoDockButton(coordinator, key, cap, body) for key, cap, body in buttons if cap in caps)]
    return []


async def async_setup_platform(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback, platform: str
) -> None:
    """Add a Valetudo entry's entities of one platform."""
    if entities := _entities(platform, entry.runtime_data.coordinator, entry.runtime_data.dock):
        async_add_entities(entities)
