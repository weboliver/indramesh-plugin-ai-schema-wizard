// Phase 306 (AIWIZ-01/02): the ai-schema-wizard plugin input step.
//
// The host `SchemaWizardModal` renders this inside its `PluginContributionBoundary`
// and owns the footer (Back), navigation, review and the strict Core final save.
// This component owns exactly the approved input surface (306-UI-SPEC §S3–S5):
// description, optional domain category, the five example chips, the one honest
// pending row and the inline error block. It never generates on mount/remount/
// back/error render and never calls a create/template route — a successful
// generation is handed to the CURRENT host attempt through `acceptDraft`, which
// opens the shared Core review without saving.
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Button,
  FormField,
  SelectInput,
  LucideIcon,
  api,
  injectPluginStyles,
  usePluginTranslation,
} from '@indramesh/plugin-api'

import { CATEGORIES, EXAMPLES } from './examples.js'
import styles from './styles.css?inline'
import {
  ERROR_COPY,
  GENERATE_PATH,
  DESCRIPTION_MAX,
  boundDescription,
  createGenerationController,
  formatCounter,
  isCounterWarning,
  isDescriptionValid,
  normalizeInputSnapshot,
  retryAllowed,
} from './input-state.js'

const PLUGIN_NAME = 'ai-schema-wizard'

function useLocale() {
  const { i18n } = usePluginTranslation(PLUGIN_NAME)
  return i18n?.resolvedLanguage || i18n?.language || undefined
}

export default function SchemaWizardInput({
  inputState = null,
  onInputStateChange,
  hasDraft = false,
  requestScope,
}) {
  const { t } = usePluginTranslation(PLUGIN_NAME)
  const locale = useLocale()

  const initial = useMemo(() => normalizeInputSnapshot(inputState), [])
  const [description, setDescription] = useState(initial.description)
  const [category, setCategory] = useState(initial.category ?? '')
  const [status, setStatus] = useState('idle') // idle | pending | error
  const [errorCode, setErrorCode] = useState(null)
  const [stylesRefused, setStylesRefused] = useState(false)

  const textareaRef = useRef(null)
  const errorTitleRef = useRef(null)
  const mountedRef = useRef(true)

  // One scoped stylesheet, injected on mount and released on unmount. A refused
  // injector OR a CSP-blocked <style> (present element, no sheet) falls back to
  // a plain local block instead of an unstyled form (S7).
  useEffect(() => {
    const handle = injectPluginStyles(PLUGIN_NAME, 'input', styles)
    const element =
      typeof document !== 'undefined'
        ? document.querySelector('style[data-plugin-owner="ai-schema-wizard"][data-plugin-style="input"]')
        : null
    if (!handle?.ok || (element && element.sheet === null)) setStylesRefused(true)
    return () => handle?.release?.()
  }, [])

  // One controller per mount. `api`/`requestScope` are stable host singletons;
  // the latest `onInputStateChange`/`onEvent` are read through refs so the
  // controller never captures a stale setter.
  const persistRef = useRef(onInputStateChange)
  persistRef.current = onInputStateChange
  const controllerRef = useRef(null)
  if (controllerRef.current === null) {
    controllerRef.current = createGenerationController({
      requestScope,
      send: (body, config) => api.post(GENERATE_PATH, body, config).then((response) => response.data),
      persist: (snapshot) => persistRef.current?.(snapshot),
      onEvent: (event) => {
        if (!mountedRef.current) return
        if (event.type === 'error') {
          setStatus('error')
          setErrorCode(event.code)
        } else if (event.type === 'accepted') {
          setStatus('idle')
          setErrorCode(null)
        }
      },
    })
  }
  const controller = controllerRef.current

  // D-03: restore the host-retained snapshot on (re)mount. This is a pure state
  // read — it NEVER triggers a request.
  useEffect(() => {
    const next = normalizeInputSnapshot(inputState)
    setDescription(next.description)
    setCategory(next.category ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputState])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // S3 initial focus: the description textarea.
  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  // S5: focus the error title when the error block appears.
  useEffect(() => {
    if (status === 'error') errorTitleRef.current?.focus()
  }, [status])

  const clearError = () => {
    if (status === 'error') {
      setStatus('idle')
      setErrorCode(null)
    }
  }

  const canGenerate = isDescriptionValid(description) && status !== 'pending'

  const runGeneration = async () => {
    if (status === 'pending') return
    setStatus('pending')
    setErrorCode(null)
    const result = await controller.generate({ description, category: category || null })
    if (!mountedRef.current) return
    if (result.ok) return // onEvent already returned to idle
    if (result.reason === 'error') return // onEvent set the error block
    if (result.reason === 'aborted' || result.reason === 'stale') return
    // 'invalid' | 'pending' | 'ignored' (401) → nothing visible to show.
    setStatus('idle')
  }

  const handleEditDescription = () => {
    clearError()
    requestAnimationFrame(() => {
      const element = textareaRef.current
      if (!element) return
      element.focus()
      const end = element.value.length
      element.setSelectionRange(end, end)
    })
  }

  // A chip fills BOTH fields with the verbatim payload/category and moves focus
  // to the textarea (S3). No selected state.
  const applyExample = (example) => {
    if (status === 'pending') return
    setDescription(boundDescription(example.text))
    setCategory(example.category)
    clearError()
    requestAnimationFrame(() => textareaRef.current?.focus())
  }

  const errorCopy = errorCode ? ERROR_COPY[errorCode] : null

  if (stylesRefused) {
    return (
      <div className="aiwiz-input" data-testid="aiwiz-input">
        <div className="aiwiz-styles-refused" role="alert" data-testid="aiwiz-styles-refused">
          {t(
            'styles.refused',
            'The AI input could not be styled, so it is not shown. Go back and choose another way to prepare your schema.',
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="aiwiz-input" data-testid="aiwiz-input">
      <p className="aiwiz-intro" data-testid="aiwiz-intro">
        {t(
          'input.intro',
          'Describe what you want to track and how the items relate. The AI proposes ObjectTypes and attributes for you to review; nothing is saved yet.',
        )}
      </p>

      <div className="aiwiz-examples" data-testid="aiwiz-examples">
        <p className="aiwiz-examples-label">{t('examples.label', 'Examples')}</p>
        <div className="aiwiz-chips">
          {EXAMPLES.map((example) => (
            <button
              key={example.id}
              type="button"
              className="aiwiz-chip"
              data-testid={`aiwiz-example-${example.id}`}
              disabled={status === 'pending'}
              onClick={() => applyExample(example)}
            >
              <LucideIcon name={example.icon} aria-hidden="true" />
              <span>{t(example.key, example.label)}</span>
            </button>
          ))}
        </div>
      </div>

      <FormField id="aiwiz-category" label={t('field.category', 'Domain category (optional)')}>
        <SelectInput
          id="aiwiz-category"
          data-testid="aiwiz-category"
          value={category}
          disabled={status === 'pending'}
          onChange={(event) => {
            setCategory(event.target.value)
            clearError()
          }}
          placeholder={t('category.auto', 'Auto-detect (no preference)')}
          options={CATEGORIES.map((option) => ({
            value: option.value,
            label: t(option.key, option.label),
          }))}
        />
      </FormField>

      <div className="aiwiz-field">
        <label htmlFor="aiwiz-description" className="aiwiz-label">
          {t('field.description', 'Description')}{' '}
          <span className="aiwiz-required" aria-hidden="true">
            *
          </span>
        </label>
        <textarea
          ref={textareaRef}
          id="aiwiz-description"
          data-testid="aiwiz-description"
          className="aiwiz-textarea"
          rows={6}
          value={description}
          maxLength={DESCRIPTION_MAX}
          readOnly={status === 'pending'}
          aria-readonly={status === 'pending' ? 'true' : undefined}
          aria-required="true"
          aria-describedby="aiwiz-description-help aiwiz-description-counter"
          placeholder={t('field.description_placeholder', 'Describe the data you want to track…')}
          onChange={(event) => {
            setDescription(boundDescription(event.target.value))
            clearError()
          }}
        />
        <div className="aiwiz-meta">
          <span id="aiwiz-description-help" className="aiwiz-help">
            {t('field.description_help', 'At least 10 characters.')}
          </span>
          <span
            id="aiwiz-description-counter"
            data-testid="aiwiz-counter"
            className={`aiwiz-counter${isCounterWarning(description.length) ? ' aiwiz-counter-warn' : ''}`}
          >
            {formatCounter(description.length, locale)}
          </span>
        </div>
      </div>

      {status === 'error' && errorCopy && (
        <div className="aiwiz-error" role="alert" data-testid="aiwiz-error">
          <p ref={errorTitleRef} tabIndex={-1} className="aiwiz-error-title" data-testid="aiwiz-error-title">
            <LucideIcon name="circle-alert" aria-hidden="true" />
            {t(errorCopy.titleKey, errorCopy.title)}
          </p>
          <p className="aiwiz-error-body">{t(errorCopy.bodyKey, errorCopy.body)}</p>
          <div className="aiwiz-error-actions">
            {retryAllowed(errorCode) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-auto min-h-8 whitespace-normal font-semibold"
                data-testid="aiwiz-retry"
                onClick={runGeneration}
              >
                {t('error.try_again', 'Try again')}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-auto min-h-8 whitespace-normal font-semibold"
              data-testid="aiwiz-edit"
              onClick={handleEditDescription}
            >
              {t('error.edit', 'Edit description')}
            </Button>
          </div>
        </div>
      )}

      {status === 'pending' ? (
        <div className="aiwiz-pending" role="status" aria-live="polite" data-testid="aiwiz-pending">
          <LucideIcon name="loader-circle" className="aiwiz-spinner" aria-hidden="true" />
          <div>
            <p className="aiwiz-pending-title">{t('pending.title', 'Generating schema')}</p>
            <p className="aiwiz-pending-body">
              {t('pending.body', 'This can take up to a minute. Going back or closing the wizard discards this request.')}
            </p>
          </div>
        </div>
      ) : status === 'error' ? null : (
        <div className="aiwiz-actions">
          {hasDraft && (
            <p className="aiwiz-notice" data-testid="aiwiz-regenerate-notice">
              {t('notice.regenerate', 'Generating again replaces the current draft.')}
            </p>
          )}
          <Button
            type="button"
            variant="primary"
            size="sm"
            className="aiwiz-generate h-auto min-h-8 whitespace-normal font-semibold"
            data-testid="aiwiz-generate"
            disabled={!canGenerate}
            onClick={runGeneration}
          >
            {t('action.generate', 'Generate Schema')}
          </Button>
        </div>
      )}
    </div>
  )
}
