"""The ai-schema-wizard plugin's HTTP surface (Phase 306, AIWIZ-01).

Both routes carry ``require_permission('ai-schema-wizard','generate')`` UNDER the
Core mount chain (authentication + ``plugin-runtime:use`` + active-state), so
the whole plugin is refused at mount time if an operation lacks a known business
permission.

Contract (the Core wizard consumes it):

* ``GET /status`` -> ``{"available": bool}`` — ``ctx.llm.is_configured()`` only.
  Never a provider request, model name, base URL or key; an invalid
  configuration is simply ``available: false``.
* ``POST /generate`` -> ``{"draft": {...}, "warnings": [...],
  "suggestedName": str|null}`` — an inert, validated, source-free draft. Nothing
  is persisted and no Source/actor/origin/name authority is carried.

The request body is parsed by hand so a rejected input is answered with a
bounded ``input_rejected`` detail that never echoes the caller's input (the
default FastAPI 422 body includes the offending value). Generation failures are
answered with the plugin's FIXED ``{code, message}`` categories — never a raw
provider text, prompt or key.
"""

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import ValidationError

from indramesh.sdk import require_permission

from . import generation
from .models import GenerateSchemaRequest, GenerateSchemaResponse

_GENERATE_DEPENDENCY = (Depends(require_permission("ai-schema-wizard", "generate")),)

_INPUT_REJECTED = {
    "code": "input_rejected",
    "message": "Use a description of 10 to 2000 characters and an optional category.",
}


def build_router(ctx) -> APIRouter:
    """Build the router closing over the mount-time plugin context."""
    router = APIRouter()

    @router.get("/status", dependencies=list(_GENERATE_DEPENDENCY))
    async def status():
        return {"available": ctx.llm.is_configured()}

    @router.post(
        "/generate",
        response_model=GenerateSchemaResponse,
        dependencies=list(_GENERATE_DEPENDENCY),
    )
    async def generate(request: Request):
        try:
            raw = await request.json()
        except Exception:
            raise HTTPException(status_code=422, detail=_INPUT_REJECTED) from None
        if not isinstance(raw, dict):
            raise HTTPException(status_code=422, detail=_INPUT_REJECTED)
        try:
            body = GenerateSchemaRequest.model_validate(raw)
        except ValidationError:
            raise HTTPException(status_code=422, detail=_INPUT_REJECTED) from None

        try:
            draft, warnings, suggested_name = await generation.generate_draft(
                ctx, body.description, body.category
            )
        except generation.GenerationFailure as failure:
            raise HTTPException(
                status_code=failure.status_code,
                detail={"code": failure.code, "message": failure.message},
            ) from None

        return GenerateSchemaResponse(
            draft=draft, warnings=warnings, suggested_name=suggested_name
        )

    return router
