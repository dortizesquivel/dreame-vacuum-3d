"""Asking Home Assistant's AI task about the robot's pictures (docs/AI.md).

The integration talks to no model itself: it hands the pictures to the AI task entity chosen in the robot's options
(`ai_task.generate_data`), which may be a model running at home. A picture goes as a file in a temporary folder,
named to the AI task by a `media-source://dreame_vacuum_3d/<token>` id (see media_source.py) for as long as the task
runs, then deleted.
"""

from __future__ import annotations

import json
import logging
from pathlib import Path
import re
import tempfile
from typing import Any
import uuid

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util.hass_dict import HassKey

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

# token → the picture's file, while a task reads it
AI_FILES: HassKey[dict[str, Path]] = HassKey(f"{DOMAIN}_ai_files")

LANGUAGES = {
    "ca": "Catalan",
    "de": "German",
    "en": "English",
    "es": "Spanish",
    "eu": "Basque",
    "fr": "French",
    "gl": "Galician",
    "it": "Italian",
    "nl": "Dutch",
    "pl": "Polish",
    "pt": "Portuguese",
    "ru": "Russian",
    "zh": "Chinese",
}

_FENCE = re.compile(r"^```[a-zA-Z]*\s*|\s*```$")


class AIError(Exception):
    """The AI task couldn't be asked, or failed."""


def language(hass: HomeAssistant) -> str:
    """The name of Home Assistant's language, for a prompt to answer in."""
    code = (hass.config.language or "en").split("-")[0].lower()
    return LANGUAGES.get(code, code)


async def ask(
    hass: HomeAssistant, entity_id: str, task_name: str, instructions: str, images: list[bytes] | None = None
) -> Any:
    """The AI task's answer to `instructions` about `images` (JPEG): parsed when it is JSON, else the text."""
    from homeassistant.components import ai_task

    tokens: dict[str, Path] = {}
    files = hass.data.setdefault(AI_FILES, {})
    try:
        for image in images or []:
            token = uuid.uuid4().hex
            tokens[token] = files[token] = await hass.async_add_executor_job(_write, image)
        result = await ai_task.async_generate_data(
            hass,
            task_name=task_name,
            entity_id=entity_id,
            instructions=instructions,
            attachments=[
                {"media_content_id": f"media-source://{DOMAIN}/{token}", "media_content_type": "image/jpeg"}
                for token in tokens
            ]
            or None,
        )
    except (HomeAssistantError, KeyError) as err:
        raise AIError(str(err) or type(err).__name__) from err
    finally:
        for token in tokens:
            files.pop(token, None)
        if tokens:
            await hass.async_add_executor_job(_remove, list(tokens.values()))
    return parse(result.data)


def parse(data: Any) -> Any:
    """An answer as JSON when it is (also inside a ```json fence, or after some words), else the text as it is."""
    if not isinstance(data, str):
        return data
    text = _FENCE.sub("", data.strip())
    for start, end in (("{", "}"), ("[", "]")):
        i, j = text.find(start), text.rfind(end)
        if 0 <= i < j:
            try:
                return json.loads(text[i : j + 1])
            except ValueError:
                continue
    return data.strip()


def _write(image: bytes) -> Path:
    with tempfile.NamedTemporaryFile(prefix="dreame-ai-", suffix=".jpg", delete=False) as f:
        f.write(image)
        return Path(f.name)


def _remove(paths: list[Path]) -> None:
    for path in paths:
        path.unlink(missing_ok=True)
