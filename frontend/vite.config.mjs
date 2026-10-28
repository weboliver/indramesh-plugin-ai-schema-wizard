// Plugin-local REGISTRATION build (Phase 306, AIWIZ-01/02; Phase-303 D-13/D-14
// model, mirroring plugins/log-explorer/frontend/vite.config.mjs).
//
// Produces `plugins/ai-schema-wizard/static/ai-schema-wizard.js`: a single ES
// file that registers the plugin's one `schemaWizardEntries` contribution and
// ships the plugin's input step. Every host singleton is externalized BY
// IDENTITY so the bundle shares the host's one React, Router, QueryClient and
// authenticated api client (the import map in frontend/index.html resolves those
// bare specifiers at runtime).
//
// The plugin owns no chart/vendor payload: the input is plain React + one scoped
// stylesheet imported with `?inline` (so it becomes a JS string and no separate
// CSS asset is emitted). It is built with the INSTALLED host Vite — there is no
// plugin-local node_modules or package toolchain.
export default {
  root: import.meta.dirname,
  build: {
    lib: {
      entry: 'index.jsx',
      formats: ['es'],
      fileName: () => 'ai-schema-wizard.js',
    },
    outDir: '../static',
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      external: [
        'react',
        'react/jsx-runtime',
        'react-dom',
        'react-dom/client',
        'react-router',
        'react-router-dom',
        '@tanstack/react-query',
        '@indramesh/plugin-api',
      ],
    },
  },
}
