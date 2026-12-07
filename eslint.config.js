// eslint.config.js
// ESLint 10 flat config. Replaces the old .eslintrc.cjs (ESLint 8, removed).
// Docs: https://eslint.org/docs/latest/use/configure/configuration-files
import js from '@eslint/js';
import globals from 'globals';

export default [
  // Ignore generated artefacts and third-party code.
  {
    ignores: [
      'node_modules/**',
      'test-results/**',
      'playwright-report/**',
      'playwright/.cache/**',
      'screenshots/**',
    ],
  },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
        // k6 load-test scripts run in the k6 runtime, not Node.
        __ENV: 'readonly',
      },
    },
    rules: {
      // Warn on leftover debug output and unused variables
      // (same rules as the old .eslintrc.cjs).
      'no-console': 'warn',
      'no-unused-vars': 'warn',
    },
  },
];
