# ai-schema-wizard plugin

The plugin owns **AI-assisted schema generation** for the Core schema wizard. It turns one
free-text description into a strict, source-free schema-tree draft through the provider-neutral
Core LLM facade (`ctx.llm`) and hands that inert draft back to the **Core-owned** review /
final-save path. The plugin never writes a schema, never selects a Source and never owns the final
name.

- Manifest: `plugin.toml` (`capabilities = ["api_routes"]`, `active_by_default = true`).
- Backend: `module.py` (module) → `routes.py` (HTTP surface) → `generation.py` (bounded logic) +
  `models.py` / `prompt.py`.
- Frontend: `frontend/index.jsx` registers exactly one `schemaWizardEntries` contribution and its
  five language catalogues; `frontend/SchemaWizardInput.jsx` is the input step.
- Committed artifact: `static/ai-schema-wizard.js` — one host-only ES module.

## Install

The plugin is distributed as its own repository and installed into a running IndraMesh Core stack.
**Requires IndraMesh Core 1.0.0 or later** (plugin API `1.0.0`). It is a read-only mirror of the
maintainer's develop repository, so it is **not standalone buildable** today — the plugin SDK ships
in a later release; the committed bundle in this repository is the supported distribution format.

**Compose stack** — from the Core checkout root:

```bash
./install_plugin_docker.sh https://github.com/weboliver/indramesh-plugin-ai-schema-wizard
```

The script clones the repository, copies the plugin to `<core>/plugins/ai-schema-wizard` and
restarts `backend` and `worker` so the plugin registry re-scans. The destination directory name
comes from the plugin's own manifest; a second argument overrides it only if you deliberately want
a different name. The same command accepts a local directory instead of the URL.

**Local k3s stack** — from the Core checkout root, with a kubeconfig for the cluster
(`KUBECONFIG=$HOME/.kube/config` when it is not already at the default location):

```bash
./install_plugin_k8s.sh https://github.com/weboliver/indramesh-plugin-ai-schema-wizard
```

The script copies the plugin directory onto the plugins PVC and restarts `backend` and `worker`.

A URL source accepts an optional ref (tag or branch) as a further argument; without one the default
branch is installed.

**Kubernetes networking.** This plugin generates its schema drafts through the configured LLM
endpoint. With the default chart values the backend and worker may reach public addresses on port
443, so a hosted provider works without further steps. A provider on a private address or on another
port (a local Ollama or vLLM server, for example) needs an explicit egress entry: the installer adds
a private `LLM_BASE_URL` host by itself, and other targets go into `K8S_EGRESS_ALLOW` in the `.env`.
See *Outbound connections on Kubernetes* in the Core `docs/CONFIGURATION.md`. Without a working route
the plugin is still installed and **active** and its pages appear, but a generation run stops at the
first call with `reason=unreachable`, and the UI reports that the AI service could not be reached.
The Compose stack needs no such rule: it has ordinary outbound network access.

**Manual equivalent:** copy the plugin directory to `<core>/plugins/ai-schema-wizard` yourself and
restart `backend` **and** `worker`. Plugin discovery runs exactly once at process startup — there
is no live filesystem watch — so both processes must be restarted before the plugin is registered.

**Replacing an installed plugin:** both installers refuse an existing destination and neither offers
a way around that refusal. An installed plugin is replaced by removing its directory deliberately
first — `plugins/ai-schema-wizard` in a Compose checkout, the plugin's directory on the plugins PVC
on Kubernetes — and installing again. See **Installing and Updating Plugins** in the Core README for the removal commands, including the writable helper pod for the k3s case.

## Permissions

| Permission | Default roles | Purpose |
|---|---|---|
| `ai-schema-wizard:generate` | Administrator, Editor | Generate schema drafts with AI through the ai-schema-wizard plugin. |

Declared in `plugin.toml` (`[[permissions]]`), granted insert-only on first discovery, and
independent of `schema-templates:create` / `schemas:create`.

## Configuration

- **No `[config_schema]`** — the plugin reads no plugin configuration.
- **LLM:** one `POST /generate` call goes through the Core provider-neutral LLM facade (`ctx.llm`).
  It is available only when the serving process has a working `LLM_*` configuration
  (`LLM_PROVIDER`/`LLM_MODEL`/`LLM_BASE_URL`/`LLM_API_KEY`/`LLM_MODE`, with `LLM_API_KEY`
  non-empty). **No key = off:** without it the AI entry is hidden
  (`GET /api/v1/plugins/ai-schema-wizard/status` → `{"available": false}`) while the Core template
  library and the manual wizard keep working.
- The plugin adds no vendor client, no provider default and no new secret variable.

## Task types

None — `capabilities = ["api_routes"]`: generation is one user-triggered HTTP request, and the
plugin publishes no task type, connector or job.

## Frontend

Bundle `static/ai-schema-wizard.js` (one host-only ES module built with the host Vite toolchain);
extension point `schemaWizardEntries`; five language catalogs and its scoped `.aiwiz-input` styles.
See "Build and verify" and the import-map contract below.

## Ownership boundary

| Owned by this plugin | Owned by Core (must not be duplicated here) |
|---|---|
| The generation/status API and the input UI | Source selection, final name, the atomic whole-tree write |
| The modeling prompt, the five examples and their copy | The strict read-only draft preflight and the final materializer |
| The plugin-owned `ai-schema-wizard:generate` permission | `plugin-runtime:use`, active-state and RBAC enforcement |
| The registration/input ES bundle and its catalogs | Review/selection UI, template library, manual wizard |

The plugin imports only the public `indramesh.sdk` surface on the backend (Core's import-policy
failure gate refuses a plugin that reaches into Core internals) and only host-singleton identity
re-exports on the frontend.

## Build and verify

The bundle is built with the host Vite toolchain in the Core checkout — no plugin-local install and
no new dependency. With this plugin directory at `plugins/ai-schema-wizard`, from the Core
repository root:

```bash
npm --prefix frontend run build:plugin-ai-schema-wizard
# equivalent to: vite build --config ../plugins/ai-schema-wizard/frontend/vite.config.mjs
#             && node ../plugins/ai-schema-wizard/frontend/verify-bundle.mjs

# Fail-first self-test of the verifier itself (synthetic bad bundles must be rejected):
node plugins/ai-schema-wizard/frontend/verify-bundle.mjs --self-test
```

The verifier fails the build unless `static/ai-schema-wizard.js` is a **single self-contained ES**
module that imports only the host singletons, makes no sibling chunk/CSS/worker/font request, has a
default export, registers only the `schemaWizardEntries` family, imports only symbols that exist in
`@indramesh/plugin-api`, and carries all five locales plus its scoped `.aiwiz-input` styles.

The rebuilt `static/ai-schema-wizard.js` is committed in the Core source tree (never force-add
gitignored output: `.env`, `node_modules`, build scratch — the plugin directory carries source plus
the static bundle only and holds no credentials), and reaches an installed stack through a fresh
plugin install.

## Delivery (existing mechanisms — nothing new)

Delivery uses the platform's existing plugin distribution unchanged. There is **no release or
archive tooling** and no new service, task workflow, env key or network exception.

### Kubernetes (existing operator installer)

Install it onto the shared plugins PVC with the existing root entrypoint:

```bash
# From the Core repository root, with the operator kubeconfig:
./install_plugin_k8s.sh https://github.com/weboliver/indramesh-plugin-ai-schema-wizard
```

`install_plugin_k8s.sh` copies the plugin directory onto the `plugins-storage` claim and restarts
`backend` + `worker` so the registry re-scans. A local directory is accepted in place of the URL. It **deliberately refuses an existing destination** —
a replacement needs explicit operator approval, never a silent overwrite. It never self-migrates a
plugin-declaring database, but this plugin declares none.

**No Core image rebuild alone proves plugin delivery** — the plugin directory/bundle must actually
reach the plugins PVC (k8s) or the mounted `./plugins` directory (Compose), and the registry must
re-discover it.

### Manifest / default-active semantics

`plugin.toml` sets `active_by_default = true` and declares the `ai-schema-wizard:generate`
permission with `default_roles = ["Administrator", "Editor"]`. These defaults are applied on
**first discovery only** and are insert-only: an existing disable, an existing grant row or a later
administrative revocation is **never** re-applied or reconciled.

## Runtime contract

- **Gates:** authentication + `plugin-runtime:use` + active state (Core mount chain) **and**
  `ai-schema-wizard:generate` per route. The generation right is independent of
  `schema-templates:create` / `schemas:create`.
- **Budgets:** one user-triggered `POST /generate`; a cooperative **50**-second server deadline over
  the `ctx.llm` call plus adaptation/preflight; `max_retries=1`; a **55**-second browser timeout
  with `skipRateLimitRetry` so a `429` is a safe visible error and is never replayed. No
  provider-still-running guarantee after a client abort.
- **Fixed codes:** `input_rejected`, `unavailable`, `rate_limited`, `timeout`, `unreachable`,
  `invalid_result`, `unexpected` — never raw provider text, a prompt or a key.
- **Final save:** `POST /schemas/from-tree` (Core, `schemas:create`) and the SDK
  `create_schema_from_tree` share one strict materializer. Generation never writes; an accepted
  draft stays reviewable/savable while the plugin is disabled.
- **Translator config unchanged:** the plugin reuses the existing Core LLM facade and its env
  contract; it adds no provider configuration and no new secret variable.

## Frontend import-map / local boundary contract

The bundle is loaded by the host runtime under the existing `frontend/index.html` import map
(`react`, `react/jsx-runtime`, `react-dom`, `react-dom/client`, `react-router`, `react-router-dom`,
`@tanstack/react-query`, `@indramesh/plugin-api`). It must:

- import host singletons **by identity** (never a bundled copy) so one module instance is shared;
- use the authenticated host `api` client and the guarded request facade — no plugin-local axios,
  auth store or QueryClient;
- scope all styles to its `.aiwiz-input` root and inject them through the host style injector;
- keep the plugin's own catalogs under its namespace, importing no Core translation keys.

No broad CSP or import-map change is part of this plugin.

## Nginx proxy budget (verified 2026-10-10)

The `/api/` location in both of Core's nginx configurations (`nginx/nginx.conf` and
`deploy/helm/indramesh/nginx.conf`) sets **no** `proxy_read_timeout`, so Nginx's **60-second
default** applies and comfortably covers the **55**-second browser / **50**-second server budget.
There is **no** operator `nginx -T` step and no infrastructure change required. This is a
static-configuration fact only — it is not an observation of a running deployment's proxy health.

## Operator evidence checklist

Prove delivery against a real deployment **without** editing infrastructure:

1. **Deployed directory/bundle** — the plugin directory (including the committed
   `static/ai-schema-wizard.js`) is present on the destination: for k8s, check the plugins PVC
   content and the bundle checksum (compare `sha256sum static/ai-schema-wizard.js` locally vs. on
   the claim); for Compose, check the read-only `./plugins` mount resolves.
2. **Registry state / permission ownership** — the plugin appears as loaded/active in the Plugins
   admin page (or `GET /api/v1/plugins/ai-schema-wizard` with `plugins:read`), and the
   `ai-schema-wizard:generate` permission exists with `owner_plugin = ai-schema-wizard`. Disables
   and revocations are respected (not silently re-granted).
3. **Configured status** — `GET /api/v1/plugins/ai-schema-wizard/status` returns
   `{"available": true}` only when the LLM is configured for the serving process; `false` means the
   AI entry is hidden and Core template/manual paths remain usable.

## Verification hygiene

- **Scoped verification only:** plugin backend tests use an LLM **stub**; frontend checks are fast
  unit/lint/build checks.
- **Disposable data:** any live create uses only data created for that step (a throwaway Source and
  schema) and is cleaned up afterwards, including Elasticsearch reconciliation. Never touch
  user-authored schemas.
- **Honest limits:** the canonical wizard copy is retired as catalog/seed **data**; the retained
  Core template format still stores `schema_name` / `schema_description` so a later instantiate
  keeps the reviewed name/description, and the handoff metadata stays outside it. If a create's
  transport outcome is uncertain, keep the existing Core "check the schema list" message and never
  claim "nothing was saved". Route stubbing in scoped specs is UI evidence, not an authorization
  substitute.
- **Unobserved rollout facts stay unobserved:** remote PVC/discovery propagation and effective
  proxy health are recorded as pending operator evidence (checklist above), not asserted as
  completed live checks.

## Boundary with Core translation services

Translation services, routes, models, jobs, hooks and their i18n remain Core-owned and functional
without this plugin; this plugin neither removes nor replaces them.

## License

Apache-2.0 — see [`LICENSE`](LICENSE). The plugin bundles no third-party runtime code; the
committed bundle `static/ai-schema-wizard.js` is built from `plugins/ai-schema-wizard/frontend/`
with the Core repository's Vite toolchain.

## Status

This repository is a **read-only mirror** of the private develop repository: it is regenerated
from the Core source tree at release time, so issues and pull requests are applied upstream by
hand rather than merged here.
