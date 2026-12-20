"""The robot's pictures as media: the ones an AI task is reading, and the ones kept from the robot's camera.

- `media-source://dreame_vacuum_3d/<token>`: a picture handed to an AI task (ai.py), while the task runs.
- `media-source://dreame_vacuum_3d/<entry id>/<file>`: a picture kept for a robot with AI on (docs/AI.md), shown
  in Home Assistant's media browser under the robot's name, newest first.
"""

from __future__ import annotations

from homeassistant.components.media_player import BrowseError, MediaClass, MediaType
from homeassistant.components.media_source import (
    BrowseMediaSource,
    MediaSource,
    MediaSourceItem,
    PlayMedia,
    Unresolvable,
)
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant

from .ai import AI_FILES
from .const import BACKEND_VALETUDO, CONF_BACKEND, DOMAIN
from .pictures import PICTURE_NAME, picture_url, pictures, pictures_dir


async def async_get_media_source(hass: HomeAssistant) -> RobotPictures:
    return RobotPictures(hass)


class RobotPictures(MediaSource):
    """What the robot's camera saw."""

    name = "Dreame Vacuum 3D"

    def __init__(self, hass: HomeAssistant) -> None:
        super().__init__(DOMAIN)
        self.hass = hass

    async def async_resolve_media(self, item: MediaSourceItem) -> PlayMedia:
        ident = item.identifier or ""
        if (path := self.hass.data.get(AI_FILES, {}).get(ident)) is not None:
            return PlayMedia(url="", mime_type="image/jpeg", path=path)
        entry_id, _, name = ident.partition("/")
        entry = self.hass.config_entries.async_get_entry(entry_id)
        if entry is None or entry.domain != DOMAIN or not PICTURE_NAME.match(name):
            raise Unresolvable(f"No picture {ident}")
        path = pictures_dir(self.hass, entry_id) / name
        if not await self.hass.async_add_executor_job(path.is_file):
            raise Unresolvable(f"No picture {ident}")
        return PlayMedia(url=picture_url(entry_id, name), mime_type="image/jpeg", path=path)

    async def async_browse_media(self, item: MediaSourceItem) -> BrowseMediaSource:
        entries = [
            e
            for e in self.hass.config_entries.async_entries(DOMAIN)
            if e.data.get(CONF_BACKEND) == BACKEND_VALETUDO and e.state is ConfigEntryState.LOADED
        ]
        if not item.identifier:
            return BrowseMediaSource(
                domain=DOMAIN,
                identifier=None,
                media_class=MediaClass.DIRECTORY,
                media_content_type=MediaType.IMAGE,
                title=self.name,
                can_play=False,
                can_expand=True,
                children_media_class=MediaClass.DIRECTORY,
                children=[
                    BrowseMediaSource(
                        domain=DOMAIN,
                        identifier=e.entry_id,
                        media_class=MediaClass.DIRECTORY,
                        media_content_type=MediaType.IMAGE,
                        title=e.title,
                        can_play=False,
                        can_expand=True,
                    )
                    for e in entries
                ],
            )
        entry = next((e for e in entries if e.entry_id == item.identifier), None)
        if entry is None:
            raise BrowseError(f"No robot {item.identifier}")
        names = await self.hass.async_add_executor_job(pictures, self.hass, entry.entry_id)
        return BrowseMediaSource(
            domain=DOMAIN,
            identifier=entry.entry_id,
            media_class=MediaClass.DIRECTORY,
            media_content_type=MediaType.IMAGE,
            title=entry.title,
            can_play=False,
            can_expand=True,
            children_media_class=MediaClass.IMAGE,
            children=[
                BrowseMediaSource(
                    domain=DOMAIN,
                    identifier=f"{entry.entry_id}/{name}",
                    media_class=MediaClass.IMAGE,
                    media_content_type="image/jpeg",
                    title=name.removesuffix(".jpg"),
                    can_play=True,
                    can_expand=False,
                    thumbnail=picture_url(entry.entry_id, name),
                )
                for name in names
            ],
        )
