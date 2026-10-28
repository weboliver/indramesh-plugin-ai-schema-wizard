// Phase 306 (AIWIZ-01/02): the pure, React-free input logic for the
// ai-schema-wizard plugin.
//
// Everything that can be decided without a browser lives here so
// `node --test input-state.test.js` exercises the whole generation contract —
// bounds, error classification and the one-explicit-call controller — with
// injected host seams. `SchemaWizardInput.jsx` binds these helpers to React and
// to the host `api`/`requestScope` (D-03/D-04/D-06/D-07/D-08/D-12, Carry-02/04).
//
// The host `requestScope.beginAttempt()` facade (Plan 03 contract) owns attempt
// currency: `signal`, `isCurrent()`, `acceptDraft(envelope)` and
// `reportError(error)`. This controller never mutates host state except through
// that facade, so a late or aborted completion can never touch the wizard.

export const DESCRIPTION_MIN = 10
export const DESCRIPTION_MAX = 2000
export const COUNTER_WARN_ABOVE = 1800

// The plugin API routes are RELATIVE to the host `api` baseURL ('/api/v1/'): an
// absolute '/api/v1/plugins/...' path would double the prefix and 404.
export const GENERATE_PATH = 'plugins/ai-schema-wizard/generate'
export const STATUS_PATH = 'plugins/ai-schema-wizard/status'

// The client budget sits above the plugin's 50s cooperative server deadline
// (Plan 02) so the bounded server answer is what the user sees.
export const GENERATE_TIMEOUT_MS = 55000

// The eight fixed, plugin-owned visible error categories (306-UI-SPEC §S5).
// Provider text, exception messages, HTTP bodies, prompts and keys never map to
// a category — the mapping reads the typed status/code only (T-306-19).
export const ERROR_CODES = [
  'timeout',
  'unreachable',
  'invalid_result',
  'rate_limited',
  'not_configured',
  'permission',
  'input_rejected',
  'unexpected',
]

// A configuration or permission failure cannot be fixed by resending the same
// input, so those two categories show no "Try again" (S5). Every other failure
// keeps the input and offers an explicit retry.
const RETRYABLE_CODES = new Set([
  'timeout',
  'unreachable',
  'invalid_result',
  'rate_limited',
  'input_rejected',
  'unexpected',
])

export function retryAllowed(code) {
  return RETRYABLE_CODES.has(code)
}

// Fixed English copy per category. The plugin catalogs translate each key; the
// `title`/`body` defaults are the approved contract's English values so a
// missing catalog entry still renders fixed, safe text (never raw provider
// text).
export const ERROR_COPY = {
  timeout: {
    titleKey: 'error.timeout.title',
    title: 'Generation took too long',
    bodyKey: 'error.timeout.body',
    body: 'The AI service did not answer in time. Your description is kept. Try again, or shorten the description.',
  },
  unreachable: {
    titleKey: 'error.unreachable.title',
    title: 'AI service unreachable',
    bodyKey: 'error.unreachable.body',
    body: 'The AI service could not be reached. Your description is kept. Try again in a moment.',
  },
  invalid_result: {
    titleKey: 'error.invalid_result.title',
    title: 'No valid schema was generated',
    bodyKey: 'error.invalid_result.body',
    body: 'The AI response could not be turned into a valid schema. Your description is kept. Try again, or name the types and their relations more explicitly.',
  },
  rate_limited: {
    titleKey: 'error.rate_limited.title',
    title: 'AI service is busy',
    bodyKey: 'error.rate_limited.body',
    body: 'The AI service is limiting requests. Your description is kept. Wait a moment, then try again.',
  },
  not_configured: {
    titleKey: 'error.not_configured.title',
    title: 'AI generation is unavailable',
    bodyKey: 'error.not_configured.body',
    body: 'AI generation is not set up correctly. Ask an administrator to check the AI configuration.',
  },
  permission: {
    titleKey: 'error.permission.title',
    title: 'Permission required',
    bodyKey: 'error.permission.body',
    body: 'You no longer have permission to generate schemas. Your description is kept. Ask an administrator for access.',
  },
  input_rejected: {
    titleKey: 'error.input_rejected.title',
    title: 'Description not accepted',
    bodyKey: 'error.input_rejected.body',
    body: 'Use 10 to 2,000 characters, then try again.',
  },
  unexpected: {
    titleKey: 'error.unexpected.title',
    title: 'Generation failed',
    bodyKey: 'error.unexpected.body',
    body: 'The generation stopped unexpectedly. Your description is kept. Try again.',
  },
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

// Hard cap on the description regardless of how it arrived (typing, paste or a
// restored snapshot); the browser maxLength covers normal input, this covers
// programmatic paths (S3).
export function boundDescription(value) {
  return String(value ?? '').slice(0, DESCRIPTION_MAX)
}

// Generate is enabled only for a TRIMMED length of at least 10 (S3).
export function isDescriptionValid(description) {
  return String(description ?? '').trim().length >= DESCRIPTION_MIN
}

// The counter turns error-coloured only above 1,800 characters (S3).
export function isCounterWarning(length) {
  const value = Number(length)
  return Number.isFinite(value) && value > COUNTER_WARN_ABOVE
}

// Locale-formatted "count/max" counter (S3): grouping follows the active UI
// language, never a hardcoded separator.
export function formatCounter(count, locale) {
  const value = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0
  const format = (input) => {
    try {
      return new Intl.NumberFormat(locale).format(input)
    } catch {
      return String(input)
    }
  }
  return `${format(value)}/${format(DESCRIPTION_MAX)}`
}

// The retained snapshot the host hands back is opaque; keep only the two
// bounded, plain-JSON fields this input owns (no Source, name or metadata).
export function normalizeInputSnapshot(value) {
  if (!isPlainObject(value)) return { description: '', category: null }
  const description = boundDescription(value.description ?? '')
  const category =
    typeof value.category === 'string' && value.category !== '' ? value.category : null
  return { description, category }
}

// Map a typed request failure to one fixed visible category. Reads only the
// HTTP status and the plugin's fixed `detail.code` — never a message string.
// A 401 is handled globally by the host interceptor and returns null (render
// nothing); an aborted request is silence, not an error (S4/S5).
export function classifyGenerationError(error) {
  const status = error?.response?.status
  const code = error?.response?.data?.detail?.code

  if (status === 401) return null
  if (status === 403) return 'permission'
  if (status === 429) return 'rate_limited'
  if (status === 503) return 'not_configured'
  if (status === 504) return 'timeout'
  if (status === 502) return 'unreachable'
  if (status === 422) return code === 'input_rejected' ? 'input_rejected' : 'invalid_result'
  if (status === 500) return 'unexpected'

  if (!error?.response) {
    // No HTTP response: a client timeout is distinct from an unreachable host.
    if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') return 'timeout'
    return 'unreachable'
  }
  return 'unexpected'
}

// The inert envelope the Core wizard accepts: { draft, warnings, suggestedName? }.
// A response without a usable draft is not a handoff (caller treats it stale).
export function normalizeHandoff(data) {
  if (!isPlainObject(data) || !isPlainObject(data.draft)) return null
  const envelope = {
    draft: data.draft,
    warnings: Array.isArray(data.warnings) ? data.warnings.filter((w) => typeof w === 'string') : [],
  }
  if (typeof data.suggestedName === 'string' && data.suggestedName !== '') {
    envelope.suggestedName = data.suggestedName
  }
  return envelope
}

// The one-explicit-call generation controller (D-03/D-06/D-07/D-08).
//
// Injected seams keep it node-testable:
//   * `requestScope.beginAttempt()` — the host attempt facade (Plan 03 contract);
//   * `send(input, config)` — the authenticated generation request; the returned
//     promise resolves to the response body `{draft, warnings, suggestedName?}`;
//   * `persist(snapshot)` — retain the latest description/category before the
//     request starts (never a request on restore);
//   * `onEvent({type, ...})` — the component's state reconciliation hook.
//
// A second `generate()` while one is in flight is refused (`pending`), so a
// duplicate click can never send another request. Every completion is guarded by
// the attempt's `isCurrent()`; an aborted request is silent, and a stale
// success/failure invokes neither `acceptDraft` nor `reportError`.
export function createGenerationController({ requestScope, send, persist, onEvent } = {}) {
  let active = null

  function isPending() {
    return active !== null
  }

  async function generate(input = {}) {
    if (isPending()) return { ok: false, reason: 'pending' }

    const description = String(input.description ?? '')
    if (!isDescriptionValid(description)) return { ok: false, reason: 'invalid' }
    if (!requestScope || typeof requestScope.beginAttempt !== 'function') {
      return { ok: false, reason: 'invalid' }
    }

    const category =
      typeof input.category === 'string' && input.category !== '' ? input.category : null

    // Persist the latest snapshot BEFORE the attempt starts (D-03 retention).
    if (typeof persist === 'function') persist({ description, category })

    const attempt = requestScope.beginAttempt()
    active = attempt

    let data
    try {
      data = await send(
        { description: description.trim(), category },
        {
          signal: attempt?.signal,
          timeout: GENERATE_TIMEOUT_MS,
          skipRateLimitRetry: true,
        },
      )
    } catch (error) {
      if (active === attempt) active = null
      if (attempt?.signal?.aborted) return { ok: false, reason: 'aborted' }
      const code = classifyGenerationError(error)
      if (code === null) return { ok: false, reason: 'ignored' }
      if (typeof attempt?.isCurrent !== 'function' || !attempt.isCurrent()) {
        return { ok: false, reason: 'stale' }
      }
      if (typeof attempt.reportError === 'function') attempt.reportError(error)
      if (typeof onEvent === 'function') onEvent({ type: 'error', code })
      return { ok: false, reason: 'error', code }
    }

    if (active === attempt) active = null
    if (typeof attempt?.isCurrent !== 'function' || !attempt.isCurrent()) {
      return { ok: false, reason: 'stale' }
    }

    const envelope = normalizeHandoff(data)
    if (!envelope) return { ok: false, reason: 'stale' }

    attempt.acceptDraft(envelope)
    if (typeof onEvent === 'function') onEvent({ type: 'accepted', data: envelope })
    return { ok: true, data: envelope }
  }

  return { generate, isPending }
}
