// Phase 306 (AIWIZ-01/02): unit tests for the pure ai-schema-wizard input logic.
//
// No DOM, no React, no network. Run with:
//   node --test plugins/ai-schema-wizard/frontend/input-state.test.js
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'

import {
  COUNTER_WARN_ABOVE,
  DESCRIPTION_MAX,
  ERROR_CODES,
  GENERATE_TIMEOUT_MS,
  boundDescription,
  classifyGenerationError,
  createGenerationController,
  formatCounter,
  isCounterWarning,
  isDescriptionValid,
  normalizeHandoff,
  normalizeInputSnapshot,
  retryAllowed,
} from './input-state.js'
import { CATEGORIES, EXAMPLES } from './examples.js'

// A minimal stand-in for the host `requestScope.beginAttempt()` facade (Plan 03
// contract): a fresh signal per attempt, an `isCurrent` guard the test controls,
// and recording acceptDraft/reportError calls.
function createFakeRequestScope() {
  const scope = {
    attempts: [],
    current: null,
    beginAttempt() {
      let attempt
      const controller = new AbortController()
      attempt = {
        signal: controller.signal,
        isCurrent: () => scope.current === attempt && !controller.signal.aborted,
        acceptDraft(envelope) {
          if (!attempt.isCurrent()) return { ok: false, reason: 'stale' }
          attempt.accepted = envelope
          return { ok: true, data: envelope }
        },
        reportError(error) {
          attempt.errors.push(error)
          return { ok: true, error }
        },
        accepted: null,
        errors: [],
        abort() {
          controller.abort()
        },
      }
      scope.current = attempt
      scope.attempts.push(attempt)
      return attempt
    },
    // Simulate the host invalidating an attempt on Back/Close/unmount.
    invalidate(attempt) {
      if (scope.current === attempt) scope.current = null
      attempt.abort()
    },
  }
  return scope
}

function deferred() {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

const VALID_DESCRIPTION = 'Track servers and their racks in datacenters.'

function buildController(overrides = {}) {
  const scope = createFakeRequestScope()
  const calls = []
  const events = []
  const persisted = []
  const controller = createGenerationController({
    requestScope: scope,
    send: (body, config) => {
      calls.push({ body, config })
      return Promise.resolve({
        draft: { description: null, statuses: [], object_types: [{ name: 'Server', attributes: [] }] },
        warnings: [],
        suggestedName: 'Servers',
      })
    },
    persist: (snapshot) => persisted.push(snapshot),
    onEvent: (event) => events.push(event),
    ...overrides,
  })
  return { controller, scope, calls, events, persisted }
}

describe('input bounds', () => {
  it('caps the description at 2,000 characters', () => {
    assert.equal(boundDescription('x'.repeat(2500)).length, DESCRIPTION_MAX)
    assert.equal(boundDescription(null), '')
    assert.equal(boundDescription(undefined), '')
  })

  it('requires a trimmed length of at least 10', () => {
    assert.equal(isDescriptionValid('  123456789  '), false)
    assert.equal(isDescriptionValid('   1234567890   '), true)
    assert.equal(isDescriptionValid(''), false)
  })

  it('warns above 1,800 characters only', () => {
    assert.equal(COUNTER_WARN_ABOVE, 1800)
    assert.equal(isCounterWarning(1800), false)
    assert.equal(isCounterWarning(1801), true)
  })

  it('formats the counter with locale grouping', () => {
    assert.equal(formatCounter(0, 'en'), '0/2,000')
    assert.equal(formatCounter(1800, 'en'), '1,800/2,000')
    assert.equal(formatCounter(2000, 'de'), '2.000/2.000')
  })
})

describe('normalizeInputSnapshot / normalizeHandoff', () => {
  it('keeps only the bounded description/category from a retained snapshot', () => {
    assert.deepEqual(normalizeInputSnapshot(null), { description: '', category: null })
    assert.deepEqual(normalizeInputSnapshot({ description: 'ab', category: '' }), {
      description: 'ab',
      category: null,
    })
    const bounded = normalizeInputSnapshot({ description: 'x'.repeat(3000), category: 'HR & Workforce' })
    assert.equal(bounded.description.length, DESCRIPTION_MAX)
    assert.equal(bounded.category, 'HR & Workforce')
  })

  it('builds an inert envelope and drops an empty suggestion', () => {
    const withName = normalizeHandoff({
      draft: { object_types: [] },
      warnings: ['a', 3],
      suggestedName: 'Servers',
    })
    assert.deepEqual(withName, {
      draft: { object_types: [] },
      warnings: ['a'],
      suggestedName: 'Servers',
    })

    const withoutName = normalizeHandoff({ draft: {}, warnings: null })
    assert.deepEqual(withoutName, { draft: {}, warnings: [] })
    assert.equal('suggestedName' in withoutName, false)

    assert.equal(normalizeHandoff({ warnings: [] }), null)
  })
})

describe('classifyGenerationError', () => {
  it('maps each fixed typed failure to its category', () => {
    const cases = [
      [{ response: { status: 503 } }, 'not_configured'],
      [{ response: { status: 429 } }, 'rate_limited'],
      [{ response: { status: 504 } }, 'timeout'],
      [{ response: { status: 502 } }, 'unreachable'],
      [{ response: { status: 500 } }, 'unexpected'],
      [{ response: { status: 403 } }, 'permission'],
      [{ response: { status: 422, data: { detail: { code: 'invalid_result' } } } }, 'invalid_result'],
      [{ code: 'ECONNABORTED' }, 'timeout'],
      [{ code: 'ERR_NETWORK' }, 'unreachable'],
    ]
    for (const [error, expected] of cases) {
      assert.equal(classifyGenerationError(error), expected, JSON.stringify(error))
    }
  })

  it('distinguishes a rejected request from an invalid model result', () => {
    assert.equal(
      classifyGenerationError({ response: { status: 422, data: { detail: { code: 'input_rejected' } } } }),
      'input_rejected',
    )
    assert.equal(
      classifyGenerationError({ response: { status: 422, data: { detail: { code: 'invalid_result' } } } }),
      'invalid_result',
    )
  })

  it('returns null for a globally handled 401', () => {
    assert.equal(classifyGenerationError({ response: { status: 401 } }), null)
  })

  it('exposes a retryable set that excludes configuration and permission', () => {
    assert.equal(retryAllowed('timeout'), true)
    assert.equal(retryAllowed('unexpected'), true)
    assert.equal(retryAllowed('not_configured'), false)
    assert.equal(retryAllowed('permission'), false)
    for (const code of ERROR_CODES) assert.equal(typeof retryAllowed(code), 'boolean')
  })
})

describe('examples and categories (D-01 preservation)', () => {
  it('preserves the seven canonical category values verbatim', () => {
    assert.deepEqual(
      CATEGORIES.map((entry) => entry.value),
      [
        'IT Infrastructure',
        'HR & Workforce',
        'Finance & Procurement',
        'Facilities Management',
        'Software Asset Management',
        'Customer Relationship Management',
        'Compliance & Risk',
      ],
    )
  })

  it('preserves the five example payloads and their categories verbatim', () => {
    assert.equal(EXAMPLES.length, 5)
    assert.deepEqual(
      EXAMPLES.map((example) => example.label),
      ['IT Servers', 'Employees', 'Software Licenses', 'Office Equipment', 'Vendors & Contracts'],
    )
    assert.deepEqual(
      EXAMPLES.map((example) => example.category),
      [
        'IT Infrastructure',
        'HR & Workforce',
        'Software Asset Management',
        'Facilities Management',
        'Finance & Procurement',
      ],
    )
    assert.equal(
      EXAMPLES[0].text,
      'I need to track servers with hostname, IP address, operating system, CPU cores, RAM in GB, and storage in GB. Servers belong to racks. Racks are located in datacenters.',
    )
    assert.equal(
      EXAMPLES[4].text,
      'I need to track vendors with company name, contact person, email, phone, and service category. Each vendor has contracts with start date, end date, and value.',
    )
    // Every chip's payload is a valid, bounded description and every category is
    // one of the canonical values (submitted unchanged).
    const canonical = new Set(CATEGORIES.map((entry) => entry.value))
    for (const example of EXAMPLES) {
      assert.equal(isDescriptionValid(example.text), true, example.id)
      assert.ok(boundDescription(example.text).length <= DESCRIPTION_MAX, example.id)
      assert.equal(canonical.has(example.category), true, example.id)
    }
  })

  it('submits auto-detect (no category) as null', () => {
    const snapshot = normalizeInputSnapshot({ description: 'x', category: '' })
    assert.equal(snapshot.category, null)
  })
})

describe('createGenerationController — one explicit call', () => {
  it('sends exactly one authenticated call and accepts via the current attempt', async () => {
    const { controller, scope, calls, events, persisted } = buildController()

    const result = await controller.generate({ description: VALID_DESCRIPTION, category: 'IT Infrastructure' })

    assert.equal(result.ok, true)
    assert.equal(calls.length, 1)
    assert.equal(calls[0].body.description, VALID_DESCRIPTION)
    assert.equal(calls[0].body.category, 'IT Infrastructure')
    assert.equal(calls[0].config.timeout, GENERATE_TIMEOUT_MS)
    assert.equal(calls[0].config.skipRateLimitRetry, true)
    assert.ok(calls[0].config.signal, 'the attempt signal is passed to the client')

    const attempt = scope.attempts[0]
    assert.deepEqual(attempt.accepted, {
      draft: { description: null, statuses: [], object_types: [{ name: 'Server', attributes: [] }] },
      warnings: [],
      suggestedName: 'Servers',
    })
    assert.equal(attempt.errors.length, 0)
    assert.equal(events.length, 1)
    assert.equal(events[0].type, 'accepted')

    // The latest snapshot is persisted before the request.
    assert.deepEqual(persisted, [{ description: VALID_DESCRIPTION, category: 'IT Infrastructure' }])
  })

  it('never sends a request on construction or snapshot restore', () => {
    const { controller, calls } = buildController()
    // Reading a retained snapshot is pure state — the controller is not invoked.
    normalizeInputSnapshot({ description: VALID_DESCRIPTION, category: null })
    assert.equal(controller.isPending(), false)
    assert.equal(calls.length, 0)
  })

  it('refuses a duplicate submit while a request is in flight', async () => {
    const gate = deferred()
    const calls = []
    const { controller, scope } = buildController({
      send: (body, config) => {
        calls.push({ body, config })
        return gate.promise
      },
    })

    const first = controller.generate({ description: VALID_DESCRIPTION, category: null })
    const second = await controller.generate({ description: VALID_DESCRIPTION, category: null })

    assert.equal(second.ok, false)
    assert.equal(second.reason, 'pending')
    assert.equal(calls.length, 1)
    assert.equal(scope.attempts.length, 1)

    gate.resolve({ draft: { object_types: [] }, warnings: [] })
    await first
  })

  it('refuses a too-short description without sending', async () => {
    const { controller, calls } = buildController()
    const result = await controller.generate({ description: 'short', category: null })
    assert.deepEqual(result, { ok: false, reason: 'invalid' })
    assert.equal(calls.length, 0)
  })
})

describe('createGenerationController — guarded completions', () => {
  it('ignores a success whose attempt is no longer current', async () => {
    const gate = deferred()
    const { controller, scope, events } = buildController({ send: () => gate.promise })

    const pending = controller.generate({ description: VALID_DESCRIPTION, category: null })
    const attempt = scope.attempts[0]
    scope.invalidate(attempt)
    gate.resolve({ draft: { object_types: [] }, warnings: [] })

    const result = await pending
    assert.deepEqual(result, { ok: false, reason: 'stale' })
    assert.equal(attempt.accepted, null)
    assert.equal(events.length, 0)
  })

  it('never invokes the error callback for a stale failure', async () => {
    const gate = deferred()
    const { controller, scope, events } = buildController({ send: () => gate.promise })

    const pending = controller.generate({ description: VALID_DESCRIPTION, category: null })
    const attempt = scope.attempts[0]
    scope.invalidate(attempt)
    gate.reject({ response: { status: 504 } })

    const result = await pending
    assert.deepEqual(result, { ok: false, reason: 'aborted' })
    assert.equal(attempt.errors.length, 0)
    assert.equal(events.length, 0)
  })

  it('treats cancellation as silent (not an error)', async () => {
    const gate = deferred()
    const { controller, scope, events } = buildController({ send: () => gate.promise })

    const pending = controller.generate({ description: VALID_DESCRIPTION, category: null })
    const attempt = scope.attempts[0]
    attempt.abort()
    gate.reject({ code: 'ERR_CANCELED' })

    const result = await pending
    assert.deepEqual(result, { ok: false, reason: 'aborted' })
    assert.equal(attempt.errors.length, 0)
    assert.equal(events.length, 0)
  })

  it('reports a current typed failure once through the host attempt', async () => {
    const { controller, scope, events } = buildController({
      send: () => Promise.reject({ response: { status: 504 } }),
    })

    const result = await controller.generate({ description: VALID_DESCRIPTION, category: null })

    assert.deepEqual(result, { ok: false, reason: 'error', code: 'timeout' })
    const attempt = scope.attempts[0]
    assert.equal(attempt.errors.length, 1)
    assert.equal(events.length, 1)
    assert.deepEqual(events[0], { type: 'error', code: 'timeout' })
  })

  it('renders nothing for a 401 and never calls the error callback', async () => {
    const { controller, events } = buildController({
      send: () => Promise.reject({ response: { status: 401 } }),
    })

    const result = await controller.generate({ description: VALID_DESCRIPTION, category: null })
    assert.deepEqual(result, { ok: false, reason: 'ignored' })
    assert.equal(events.length, 0)
  })

  it('does not accept a response that carries no usable draft', async () => {
    const { controller, scope } = buildController({
      send: () => Promise.resolve({ warnings: ['x'] }),
    })

    const result = await controller.generate({ description: VALID_DESCRIPTION, category: null })
    assert.deepEqual(result, { ok: false, reason: 'stale' })
    assert.equal(scope.attempts[0].accepted, null)
  })
})
