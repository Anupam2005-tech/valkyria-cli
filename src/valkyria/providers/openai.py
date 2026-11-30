"""
OpenAI provider — GPT and o-series reasoning models.

API docs: https://platform.openai.com/docs/api-reference/models/list
Models endpoint: GET https://api.openai.com/v1/models
"""

from __future__ import annotations

from valkyria.providers._http import fetch_bearer_json, validate_bearer_key
from valkyria.providers.base import ModelCapability, ModelInfo

OPENAI_API_BASE = "https://api.openai.com/v1"

_NON_CHAT_KEYWORDS = (
    "whisper",
    "tts-",
    "dall-e",
    "sora",
    "moderation",
    "babbage",
    "davinci",
    "gpt-image",
    "chatgpt-image",
    "-realtime",
    "-audio",
    "-transcribe",
    "-search-api",
)

_VISION_PREFIXES = (
    "gpt-5",
    "gpt-4.5",
    "gpt-4.1",
    "gpt-4o",
    "gpt-4-turbo",
    "chatgpt-4o",
    "o1",
    "o3",
    "o4",
)


def _infer_context_window(lower_id: str) -> int | None:
    if lower_id.startswith(("gpt-4.1", "gpt-5")):
        return 1_047_576
    if lower_id.startswith(("o1", "o3", "o4")):
        return 200_000
    if lower_id.startswith(("gpt-4o", "gpt-4-turbo", "gpt-4.5", "chatgpt-4o")):
        return 128_000
    if lower_id.startswith("gpt-3.5"):
        return 16_385
    return None


class OpenAIProvider:
    """OpenAI inference provider."""

    @property
    def name(self) -> str:
        return "OpenAI"

    @property
    def key(self) -> str:
        return "openai"

    async def validate_key(self, api_key: str) -> bool:
        """Validate by listing models."""
        return await validate_bearer_key(f"{OPENAI_API_BASE}/models", api_key)

    async def fetch_models(self, api_key: str) -> list[ModelInfo]:
        """Fetch OpenAI model catalog."""
        data = await fetch_bearer_json(f"{OPENAI_API_BASE}/models", api_key)
        if data is None:
            return []

        models: list[ModelInfo] = []
        for item in data.get("data", []):
            model_id: str = item.get("id", "")
            if not model_id:
                continue
            lower_id = model_id.lower()
            if any(kw in lower_id for kw in _NON_CHAT_KEYWORDS):
                continue

            caps: list[ModelCapability] = []
            if lower_id.startswith("text-embedding-"):
                caps.append(ModelCapability.EMBEDDINGS)
            elif lower_id.startswith(("gpt-", "chatgpt-", "o1", "o3", "o4")):
                caps.extend((ModelCapability.CHAT, ModelCapability.CODE))
                has_vision = any(lower_id.startswith(p) for p in _VISION_PREFIXES)
                if has_vision and not lower_id.startswith(("o1-mini", "o1-preview")):
                    caps.append(ModelCapability.VISION)
            else:
                continue

            models.append(
                ModelInfo(
                    id=model_id,
                    name=model_id,
                    provider="openai",
                    capabilities=caps,
                    context_window=item.get("context_window") or _infer_context_window(lower_id),
                )
            )

        return models
