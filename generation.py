"""Bounded ``ctx.llm`` generation into a validated inert draft (AIWIZ-01, D-06/07/08).

The generation route calls this module: it turns one user description into a
strict, source-free schema-tree draft through the provider-neutral Core facade
(``ctx.llm``) and the shared read-only SDK preflight
(``indramesh.sdk.validate_schema_tree_draft``). Nothing is written and no
Source, actor, origin or name authority is carried — Core owns Source
selection, the final name and the atomic write.

Bounding and safety (D-06/07/08, Carry-03/04):

* one user-triggered call, at most ONE internal structured retry, wrapped in a
  cooperative 50-second deadline over the awaited facade call AND the
  adaptation/preflight;
* strict input/output collection and string caps (``models``) plus a total
  serialized handoff byte budget;
* typed SDK failures map to a FIXED ``(status, code, message)`` — raw exception
  text, provider bodies, prompts and keys are never serialized or logged;
* a client cancellation (``asyncio.CancelledError``) is NOT a failure and is
  always propagated.
"""

import asyncio
import json
from typing import List, Optional, Tuple

from pydantic import ValidationError

from indramesh.sdk import (
    CoreDataInvalid,
    LLMAuthFailed,
    LLMConfigError,
    LLMError,
    LLMModelNotFound,
    LLMNotConfigured,
    LLMRateLimited,
    LLMResponseInvalid,
    LLMTimeout,
    LLMUnreachable,
    validate_schema_tree_draft,
)

from .models import (
    MAX_WARNINGS,
    MAX_WARNING_LENGTH,
    GenerationOutput,
)
from .prompt import build_messages, resolve_icon_key

# D-06/07: the cooperative application deadline covering the awaited facade call
# plus adaptation/preflight. It is a cooperative budget, NOT a guarantee the
# remote provider stops; the inner structured retry is capped at one.
GENERATION_DEADLINE_SECONDS = 50.0
GENERATION_MAX_RETRIES = 1

# A9: the total serialized handoff budget (defence against a large-but-valid
# response; it never claims to cap the provider's own token usage).
MAX_HANDOFF_BYTES = 128 * 1024

_MESSAGES = {
    "unavailable": "AI generation is not set up correctly.",
    "rate_limited": "The AI service is limiting requests. Try again in a moment.",
    "timeout": "The AI service did not answer in time. Try again.",
    "unreachable": "The AI service could not be reached. Try again in a moment.",
    "invalid_result": "The AI response could not be turned into a valid schema.",
    "unexpected": "The generation stopped unexpectedly.",
}


class GenerationFailure(Exception):
    """A fixed, safe generation failure (status + code + message, no raw text)."""

    def __init__(self, status_code: int, code: str, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message


_UNUSABLE = (LLMNotConfigured, LLMConfigError, LLMAuthFailed, LLMModelNotFound)


def _failure_for(exc: BaseException) -> GenerationFailure:
    """Map any typed/unexpected failure to a fixed ``GenerationFailure``.

    Never includes ``str(exc)`` — the classification decides a fixed code and a
    fixed English server message only (T-306-07).
    """
    if isinstance(exc, _UNUSABLE):
        return GenerationFailure(503, "unavailable", _MESSAGES["unavailable"])
    if isinstance(exc, LLMRateLimited):
        return GenerationFailure(429, "rate_limited", _MESSAGES["rate_limited"])
    if isinstance(exc, (LLMTimeout, TimeoutError)):
        return GenerationFailure(504, "timeout", _MESSAGES["timeout"])
    if isinstance(exc, LLMUnreachable):
        return GenerationFailure(502, "unreachable", _MESSAGES["unreachable"])
    if isinstance(exc, (LLMResponseInvalid, CoreDataInvalid, ValidationError)):
        return GenerationFailure(422, "invalid_result", _MESSAGES["invalid_result"])
    return GenerationFailure(500, "unexpected", _MESSAGES["unexpected"])


def _bounded_warnings(warnings: List[str]) -> List[str]:
    """At most ``MAX_WARNINGS`` warnings, each truncated to ``MAX_WARNING_LENGTH``."""
    return [str(warning)[:MAX_WARNING_LENGTH] for warning in warnings[:MAX_WARNINGS]]


def adapt_to_draft(output: GenerationOutput) -> Tuple[dict, List[str]]:
    """Map the plugin-owned generation output onto the neutral draft envelope.

    Only ``description``/``statuses``/``object_types`` cross: the suggested name
    travels BESIDE the draft (never inside it) and no Source/actor/origin is
    ever added. Icon suggestions are resolved to a known Lucide name
    (presentation only) with a bounded, value-free warning when a fallback was
    applied.
    """
    warnings: List[str] = []
    object_types = []
    for index, object_type in enumerate(output.object_types):
        data = object_type.model_dump()
        icon, changed = resolve_icon_key(object_type.name, object_type.icon_key)
        data["icon_key"] = icon
        if changed:
            warnings.append(
                f"object_types[{index}]: the icon suggestion was not recognized; "
                "a default icon was applied."
            )
        object_types.append(data)
    draft = {
        "description": output.description,
        "statuses": [status.model_dump() for status in output.statuses],
        "object_types": object_types,
    }
    return draft, _bounded_warnings(warnings)


def _enforce_handoff_size(payload: dict) -> None:
    """Reject a serialized handoff above the byte budget (never echoes content)."""
    try:
        encoded = json.dumps(
            payload, ensure_ascii=False, separators=(",", ":")
        ).encode("utf-8")
    except (TypeError, ValueError):
        raise GenerationFailure(
            422, "invalid_result", _MESSAGES["invalid_result"]
        ) from None
    if len(encoded) > MAX_HANDOFF_BYTES:
        raise GenerationFailure(422, "invalid_result", _MESSAGES["invalid_result"])


async def generate_draft(
    ctx, description: str, category: Optional[str] = None
) -> Tuple[dict, List[str], Optional[str]]:
    """One bounded ``ctx.llm`` completion into ``(draft, warnings, suggested_name)``.

    The model output is adapted to the strict draft envelope and validated by
    the SAME read-only SDK preflight final creation uses, so a draft that
    validates here is accepted unchanged by Core — unknown types and broken
    graphs are rejected, never silently repaired. Every awaited step (facade
    call, adaptation, preflight) sits inside the one cooperative deadline.
    """
    messages = build_messages(description, category)
    try:
        async with asyncio.timeout(GENERATION_DEADLINE_SECONDS):
            output = await ctx.llm.generate_structured(
                messages=messages,
                response_model=GenerationOutput,
                temperature=0.2,
                max_retries=GENERATION_MAX_RETRIES,
            )
            draft_mapping, warnings = adapt_to_draft(output)
            validated = validate_schema_tree_draft(draft_mapping)
            draft = validated.model_dump()
            _enforce_handoff_size(
                {
                    "draft": draft,
                    "warnings": warnings,
                    "suggestedName": output.suggested_name,
                }
            )
    except asyncio.CancelledError:
        raise
    except GenerationFailure:
        raise
    except Exception as exc:  # noqa: BLE001 - mapped to a fixed safe failure
        raise _failure_for(exc) from None
    return draft, warnings, output.suggested_name
