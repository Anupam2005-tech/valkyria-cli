"""
Anthropic provider — Claude Sonnet, Opus, and Haiku models.

API docs: https://docs.anthropic.com/en/api/models-list
Models endpoint: GET https://api.anthropic.com/v1/models
"""

from __future__ import annotations

from typing import Any

import httpx

from valkyria.providers.base import ModelCapability, ModelInfo

ANTHROPIC_API_BASE = "https://api.anthropic.com/v1"
_ANTHROPIC_VERSION = "2023-06-01"


def _anthropic_headers(api_key: str) -> dict[str, str]:
    return {
        "x-api-key": api_key,
        "anthropic-version": _ANTHROPIC_VERSION,
    }


class AnthropicProvider:
    """Anthropic Claude provider."""

    @property
    def name(self) -> str:
        return "Anthropic"

    @property
    def key(self) -> str:
        return "anthropic"

    async def validate_key(self, api_key: str) -> bool:
        """Validate by listing models."""
        try:
            async with httpx.AsyncClient() as client:
                resp = await client.get(
                    f"{ANTHROPIC_API_BASE}/models",
                    headers=_anthropic_headers(api_key),
                    params={"limit": "1"},
                    timeout=10.0,
                )
                return resp.status_code == 200
        except httpx.HTTPError:
            return False

    async def fetch_models(self, api_key: str) -> list[ModelInfo]:
        """Fetch Anthropic model catalog."""
        models: list[ModelInfo] = []
        after_id: str | None = None

        try:
            async with httpx.AsyncClient() as client:
                while True:
                    params: dict[str, str] = {"limit": "100"}
                    if after_id:
                        params["after_id"] = after_id

                    resp = await client.get(
                        f"{ANTHROPIC_API_BASE}/models",
                        headers=_anthropic_headers(api_key),
                        params=params,
                        timeout=15.0,
                    )
                    resp.raise_for_status()
                    data: dict[str, Any] = resp.json()

                    for item in data.get("data", []):
                        model_id: str = item.get("id", "")
                        if not model_id:
                            continue
                        caps = [
                            ModelCapability.CHAT,
                            ModelCapability.CODE,
                            ModelCapability.VISION,
                        ]
                        models.append(
                            ModelInfo(
                                id=model_id,
                                name=item.get("display_name") or model_id,
                                provider="anthropic",
                                capabilities=caps,
                                context_window=item.get("context_window") or 200_000,
                            )
                        )

                    if not data.get("has_more") or not data.get("last_id"):
                        break
                    after_id = str(data["last_id"])
        except (httpx.HTTPError, ValueError):
            pass

        return models

