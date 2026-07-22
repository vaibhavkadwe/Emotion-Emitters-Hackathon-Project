"""OpenAI-compatible LLM client. Wraps provider-agnostic config.

Reads LLM_PROVIDER, LLM_API_KEY, LLM_BASE_URL, LLM_MODEL, LLM_MODEL_SMALL
from env. Designed to switch between NVIDIA NIM and xAI Grok without
touching agent code.
"""
from __future__ import annotations

import os
from functools import lru_cache
from typing import Optional

from openai import OpenAI


@lru_cache(maxsize=1)
def get_llm_client() -> OpenAI:
    api_key = os.environ.get("LLM_API_KEY")
    if not api_key:
        # Provide a dummy so the import doesn't fail; real calls will error.
        api_key = "MISSING_KEY"
    base_url = os.environ.get("LLM_BASE_URL", "https://integrate.api.nvidia.com/v1")
    return OpenAI(api_key=api_key, base_url=base_url)


def small_model() -> str:
    return os.environ.get("LLM_MODEL_SMALL") or os.environ.get("LLM_MODEL", "meta/llama-3.1-8b-instruct")


def big_model() -> str:
    return os.environ.get("LLM_MODEL", "meta/llama-3.1-70b-instruct")


def chat(
    messages: list[dict],
    *,
    model: Optional[str] = None,
    temperature: float = 0.2,
    max_tokens: int = 700,
    timeout: float = 30.0,
) -> str:
    """Single-shot chat. Returns the assistant message text."""
    client = get_llm_client()
    resp = client.chat.completions.create(
        model=model or big_model(),
        messages=messages,
        temperature=temperature,
        max_tokens=max_tokens,
        timeout=timeout,
    )
    return resp.choices[0].message.content or ""


def available() -> bool:
    """True if an API key is configured."""
    return bool(os.environ.get("LLM_API_KEY"))
