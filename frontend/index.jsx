// Phase 306 (AIWIZ-01/02): the ai-schema-wizard registration bundle entry.
//
// The default export declares exactly ONE host contribution family —
// `schemaWizardEntries` — plus the plugin's own translations. There is no page
// or navigation contribution: the wizard stays reachable only through its
// existing Core launcher (306-UI-SPEC S1). Every host singleton is imported from
// `@indramesh/plugin-api` (externalized by identity at build), so the bundle
// shares the host's one React instance and authenticated api client.
import { api } from '@indramesh/plugin-api'

import en from './locales/en.json'
import de from './locales/de.json'
import es from './locales/es.json'
import fr from './locales/fr.json'
import pt from './locales/pt.json'
import SchemaWizardInput from './SchemaWizardInput.jsx'
import { STATUS_PATH } from './input-state.js'

const PLUGIN_NAME = 'ai-schema-wizard'
const GENERATE_PERMISSION = 'ai-schema-wizard:generate'

// D-12/Carry-02: the AI entry is offered only when the plugin generation route
// reports a usable LLM configuration. The predicate runs only for already
// permitted/applicable entries and fails closed — any error or a non-true
// `available` hides the entry. It reads the boolean status only; no provider,
// model, URL or key is ever inspected.
async function isAvailable() {
  try {
    const response = await api.get(STATUS_PATH)
    return response?.data?.available === true
  } catch {
    return false
  }
}

export default {
  // FEEXT-04: the plugin ships its own per-language catalogs; the host installs
  // them under the plugin-assigned namespace `plugin-ai-schema-wizard`.
  translations: { en, de, es, fr, pt },
  schemaWizardEntries: [
    {
      id: 'generate-schema',
      label: 'Generate with AI',
      labelKey: 'entry.label',
      description: 'Describe your schema in natural language and let AI generate the structure.',
      descriptionKey: 'entry.description',
      icon: 'sparkles',
      permission: GENERATE_PERMISSION,
      isAvailable,
      component: SchemaWizardInput,
    },
  ],
}

// Referenced for documentation only; keeps PLUGIN_NAME meaningful to readers.
export { PLUGIN_NAME }
