"""
Moonshot AI (Kimi) provider — Kimi and Moonshot long-context models.

API docs: https://platform.moonshot.ai/docs/api/models
Models endpoint: GET https://api.moonshot.ai/v1/models
"""

from __future__ import annotations

from valkyria.providers._http import fetch_bearer_json, validate_bearer_key
from valkyria.providers.base import ModelCapability, ModelInfo

MOONSHOT_API_BASE = "https://api.moonshot.ai/v1"


def _infer_context_window(lower_id: str) -> int | None:
    if lower_id.startswith("kimi-k2"):
        return 262_144
    if "-128k" in lower_id:
        return 131_072
    if "-32k" in lower_id:
        return 32_768
    if "-8k" in lower_id:
        return 8_192
    return 131_072


class MoonshotProvider:
    """Moonshot AI (Kimi) inference provider."""

    @property
    def name(self) -> str:
        return "Moonshot AI (Kimi)"

    @property
    def key(self) -> str:
        return "moonshot"

    async def validate_key(self, api_key: str) -> bool:
        """Validate by listing models."""
        return await validate_bearer_key(f"{MOONSHOT_API_BASE}/models", api_key)

    async def fetch_models(self, api_key: str) -> list[ModelInfo]:
        """Fetch Moonshot AI (Kimi) model catalog."""
        data = await fetch_bearer_json(f"{MOONSHOT_API_BASE}/models", api_key)
        if data is None:
            return []

        models: list[ModelInfo] = []
        for item in data.get("data", []):
            model_id: str = item.get("id", "")
            if not model_id:
                continue

            lower_id = model_id.lower()
            caps = [ModelCapability.CHAT, ModelCapability.CODE]
            if "vision" in lower_id or lower_id.startswith("kimi-k2.5"):
                caps.append(ModelCapability.VISION)

            models.append(
                ModelInfo(
                    id=model_id,
                    name=model_id,
                    provider="moonshot",
                    capabilities=caps,
                    context_window=item.get("context_window") or _infer_context_window(lower_id),
                )
            )

        return models

