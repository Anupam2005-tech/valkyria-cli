"""
Cohere provider — Command and Embed enterprise models.

API docs: https://docs.cohere.com/v2/reference/list-models
Models endpoint: GET https://api.cohere.com/v1/models
"""

from __future__ import annotations

from typing import Any

import httpx

from valkyria.providers._http import validate_bearer_key
from valkyria.providers.base import ModelCapability, ModelInfo

COHERE_API_BASE = "https://api.cohere.com/v1"


class CohereProvider:
    """Cohere inference provider."""

    @property
    def name(self) -> str:
        return "Cohere"

    @property
    def key(self) -> str:
        return "cohere"

    async def validate_key(self, api_key: str) -> bool:
        """Validate by listing models."""
        return await validate_bearer_key(f"{COHERE_API_BASE}/models?page_size=1", api_key)

    async def fetch_models(self, api_key: str) -> list[ModelInfo]:
        """Fetch Cohere model catalog."""
        models: list[ModelInfo] = []
        page_token: str | None = None

        try:
            async with httpx.AsyncClient() as client:
                while True:
                    params: dict[str, str] = {"page_size": "100"}
                    if page_token:
                        params["page_token"] = page_token

                    resp = await client.get(
                        f"{COHERE_API_BASE}/models",
                        headers={"Authorization": f"Bearer {api_key}"},
                        params=params,
                        timeout=15.0,
                    )
                    resp.raise_for_status()
                    data: dict[str, Any] = resp.json()

                    for item in data.get("models", []):
                        model_id: str = item.get("name", "")
                        if not model_id:
                            continue
                        endpoints = {str(e).lower() for e in item.get("endpoints", [])}
                        caps: list[ModelCapability] = []
                        if "embed" in endpoints:
                            caps.append(ModelCapability.EMBEDDINGS)
                        if "chat" in endpoints:
                            caps.extend((ModelCapability.CHAT, ModelCapability.CODE))
                            if item.get("supports_vision") or "vision" in model_id.lower():
                                caps.append(ModelCapability.VISION)
                        if not caps:
                            continue

                        models.append(
                            ModelInfo(
                                id=model_id,
                                name=model_id,
                                provider="cohere",
                                capabilities=caps,
                                context_window=item.get("context_length"),
                            )
                        )

                    page_token = data.get("next_page_token")
                    if not page_token:
                        break
        except (httpx.HTTPError, ValueError):
            pass

        return models

