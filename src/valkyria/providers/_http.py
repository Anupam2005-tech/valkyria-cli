"""Shared HTTP helpers for OpenAI-compatible provider model catalogs."""

from __future__ import annotations

from typing import Any

import httpx


async def validate_bearer_key(models_url: str, api_key: str, *, timeout: float = 10.0) -> bool:
    """Return True if a GET request to ``models_url`` with a Bearer token returns HTTP 200."""
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                models_url,
                headers={"Authorization": f"Bearer {api_key}"},
                timeout=timeout,
            )
            return resp.status_code == 200
    except httpx.HTTPError:
        return False


async def fetch_bearer_json(
    models_url: str,
    api_key: str,
    *,
    timeout: float = 15.0,
) -> dict[str, Any] | None:
    """Fetch JSON payload from a Bearer-authenticated endpoint, or return None on failure."""
    try:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                models_url,
                headers={"Authorization": f"Bearer {api_key}"},
                timeout=timeout,
            )
            resp.raise_for_status()
            payload = resp.json()
            return payload if isinstance(payload, dict) else None
    except (httpx.HTTPError, ValueError):
        return None

