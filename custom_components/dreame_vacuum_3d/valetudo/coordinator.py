"""The robot's state from Valetudo: pushed by SSE, with a slow poll as a safety net."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field, replace
from datetime import timedelta
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from ..const import DOMAIN
from .client import ValetudoAuthError, ValetudoClient, ValetudoError, wait_or_stop

_LOGGER = logging.getLogger(__name__)

CAP = "/robot/capabilities/"
POLL = timedelta(seconds=60)
RECONNECT = 10.0  # s before reopening a broken SSE stream


@dataclass
class ValetudoState:
    """The state attributes Valetudo reports, flattened."""

    status: str = "idle"
    flag: str = "none"
    error: str | None = None
    battery: int | None = None
    battery_flag: str = "none"
    dock: str | None = None
    presets: dict[str, str] = field(default_factory=dict)
    attachments: dict[str, bool] = field(default_factory=dict)
    # Settings that aren't state attributes, read by the poll (the SSE stream keeps the last ones).
    volume: int | None = None
    language: str | None = None

    @classmethod
    def from_attributes(cls, attributes: list[dict[str, Any]]) -> ValetudoState:
        state = cls()
        for a in attributes:
            kind = a.get("__class")
            if kind == "StatusStateAttribute":
                state.status = str(a.get("value") or "idle")
                state.flag = str(a.get("flag") or "none")
                err = a.get("error")
                state.error = str(err.get("message")) if isinstance(err, dict) and err.get("message") else None
            elif kind == "BatteryStateAttribute":
                level = a.get("level")
                state.battery = int(level) if isinstance(level, (int, float)) else None
                state.battery_flag = str(a.get("flag") or "none")
            elif kind == "DockStatusStateAttribute":
                state.dock = str(a.get("value")) if a.get("value") else None
            elif kind == "PresetSelectionStateAttribute" and a.get("type") and a.get("value"):
                state.presets[str(a["type"])] = str(a["value"])
            elif kind == "AttachmentStateAttribute" and a.get("type"):
                state.attachments[str(a["type"])] = bool(a.get("attached"))
        return state


class ValetudoCoordinator(DataUpdateCoordinator[ValetudoState]):
    """Keeps `data` current: the attributes SSE stream updates it at once, the poll every minute."""

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        client: ValetudoClient,
        capabilities: set[str],
        presets: dict[str, list[str]],
    ) -> None:
        super().__init__(
            hass, _LOGGER, config_entry=entry, name=f"{DOMAIN} valetudo", update_interval=POLL, always_update=False
        )
        self.client = client
        self.system_id = str(entry.unique_id)
        self.capabilities = capabilities
        self.presets = presets
        self._stop = asyncio.Event()

    async def _async_update_data(self) -> ValetudoState:
        try:
            state = ValetudoState.from_attributes(await self.client.get("/robot/state/attributes") or [])
            if "SpeakerVolumeControlCapability" in self.capabilities:
                volume = (await self.client.get(f"{CAP}SpeakerVolumeControlCapability") or {}).get("volume")
                state.volume = int(volume) if isinstance(volume, (int, float)) else None
            if "VoicePackManagementCapability" in self.capabilities:
                language = (await self.client.get(f"{CAP}VoicePackManagementCapability") or {}).get("currentLanguage")
                state.language = str(language).lower() if language else None
            return state
        except ValetudoAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except ValetudoError as err:
            raise UpdateFailed(str(err)) from err

    async def run_events(self) -> None:
        """Follow the attributes SSE stream until stopped, reconnecting when it breaks."""
        while not self._stop.is_set():
            try:
                async for event, data in self.client.events("/robot/state/attributes/sse"):
                    if event == "StateAttributesUpdated" and isinstance(data, list):
                        state = ValetudoState.from_attributes(data)
                        if self.data is not None:
                            state = replace(state, volume=self.data.volume, language=self.data.language)
                        self.async_set_updated_data(state)
                    if self._stop.is_set():
                        return
            except ValetudoError as err:
                _LOGGER.debug("Valetudo state stream: %s", err)
            if await wait_or_stop(self._stop, RECONNECT):
                return

    def stop(self) -> None:
        self._stop.set()
