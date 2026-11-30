"""
DeepSeek provider — DeepSeek Chat and DeepSeek Reasoner models.

API docs: https://api-docs.deepseek.com/api/list-models
Models endpoint: GET https://api.deepseek.com/models
"""

from __future__ import annotations

from valkyria.providers._http import fetch_bearer_json, validate_bearer_key
from valkyria.providers.base import ModelCapability, ModelInfo

DEEPSEEK_API_BASE = "https://api.deepseek.com"


class DeepSeekProvider:
    """DeepSeek inference provider."""

    @property
    def name(self) -> str:
        return "DeepSeek"

    @property
    def key(self) -> str:
        return "deepseek"

    async def validate_key(self, api_key: str) -> bool:
        """Validate by listing models."""
        return await validate_bearer_key(f"{DEEPSEEK_API_BASE}/models", api_key)

    async def fetch_models(self, api_key: str) -> list[ModelInfo]:
        """Fetch DeepSeek model catalog."""
        data = await fetch_bearer_json(f"{DEEPSEEK_API_BASE}/models", api_key)
        if data is None:
            return []

        models: list[ModelInfo] = []
        for item in data.get("data", []):
            model_id: str = item.get("id", "")
            if not model_id:
                continue

            models.append(
                ModelInfo(
                    id=model_id,
                    name=model_id,
                    provider="deepseek",
                    capabilities=[ModelCapability.CHAT, ModelCapability.CODE],
                    context_window=item.get("context_window") or 128_000,
                )
            )

        return models

