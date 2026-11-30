"""
Mistral AI provider — Mistral, Codestral, Pixtral, and Ministral models.

API docs: https://docs.mistral.ai/api/#tag/models
Models endpoint: GET https://api.mistral.ai/v1/models
"""

from __future__ import annotations

from typing import Any

from valkyria.providers._http import fetch_bearer_json, validate_bearer_key
from valkyria.providers.base import ModelCapability, ModelInfo

MISTRAL_API_BASE = "https://api.mistral.ai/v1"

_NON_CHAT_KEYWORDS = ("moderation", "ocr", "voxtral", "transcribe")


class MistralProvider:
    """Mistral AI inference provider."""

    @property
    def name(self) -> str:
        return "Mistral AI"

    @property
    def key(self) -> str:
        return "mistral"

    async def validate_key(self, api_key: str) -> bool:
        """Validate by listing models."""
        return await validate_bearer_key(f"{MISTRAL_API_BASE}/models", api_key)

    async def fetch_models(self, api_key: str) -> list[ModelInfo]:
        """Fetch Mistral AI model catalog."""
        data = await fetch_bearer_json(f"{MISTRAL_API_BASE}/models", api_key)
        if data is None:
            return []

        seen: set[str] = set()
        models: list[ModelInfo] = []
        for item in data.get("data", []):
            model_id: str = item.get("id", "")
            if not model_id or model_id in seen:
                continue
            seen.add(model_id)

            lower_id = model_id.lower()
            if any(kw in lower_id for kw in _NON_CHAT_KEYWORDS):
                continue

            raw_caps: dict[str, Any] = (
                item.get("capabilities") if isinstance(item.get("capabilities"), dict) else {}
            )
            caps: list[ModelCapability] = []
            if "embed" in lower_id:
                caps.append(ModelCapability.EMBEDDINGS)
            else:
                if raw_caps and raw_caps.get("completion_chat") is False:
                    continue
                caps.extend((ModelCapability.CHAT, ModelCapability.CODE))
                if raw_caps.get("vision") or "pixtral" in lower_id:
                    caps.append(ModelCapability.VISION)

            ctx = item.get("max_context_length") or item.get("context_window")
            models.append(
                ModelInfo(
                    id=model_id,
                    name=item.get("name") or model_id,
                    provider="mistral",
                    capabilities=caps,
                    context_window=ctx,
                    description=item.get("description") or "",
                    is_active=not bool(item.get("deprecation")),
                )
            )

        return models

