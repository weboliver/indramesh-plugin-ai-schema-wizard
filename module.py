"""The ai-schema-wizard plugin module (Phase 306, AIWIZ-01).

An ``ApiRoutesPlugin`` that mounts its own schema-generation API under
``/api/v1/plugins/ai-schema-wizard``. The Core mount chain forces
authentication, ``plugin-runtime:use`` and the active-state check onto the
router, and every route additionally carries
``require_permission('ai-schema-wizard','generate')``.

Imports only the public ``indramesh.sdk`` surface — never an ``app.*`` module
(the AST gate in ``tests/test_plugin_discovery.py`` enforces this). The HTTP
surface lives in ``routes.py`` and the bounded generation logic in
``generation.py``.
"""

from indramesh.sdk import ApiRoutesPlugin

from . import routes


class AiSchemaWizardPlugin(ApiRoutesPlugin):
    """The directory-scanned ai-schema-wizard plugin (AIWIZ-01)."""

    def register_routes(self, ctx):
        # The router closes over the mount-time context so per-request access to
        # ``ctx.llm`` uses the live provider-neutral Core facade.
        return routes.build_router(ctx)

    async def on_load(self, ctx):
        ctx.logger.info("ai-schema-wizard plugin loaded")
        return None

    async def on_unload(self, ctx):
        ctx.logger.info("ai-schema-wizard plugin unloaded")
        return None

    async def health_check(self, ctx):
        return True
