"""The cleaning history of a Valetudo robot. Valetudo keeps none; recording it locally is planned (docs/VALETUDO.md)."""

from __future__ import annotations

from typing import Any


class ValetudoHistory:
    """What the history WebSocket commands read: no cleanings yet."""

    def __init__(self) -> None:
        self.cleanings: list[dict[str, Any]] = []

    async def path(self, start: int) -> dict[str, Any] | None:
        return None
