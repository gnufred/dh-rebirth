import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';

export default defineConfig([
  globalIgnores(['.svelte-kit/', 'build/', 'src/lib/generated/']),
  js.configs.recommended,
  svelte.configs.recommended,
  {
    files: ['src/**/*.{js,svelte}', 'tests/browser.mjs', 'tests/browser/**/*.mjs'],
    ignores: ['src/**/*.server.js', 'src/lib/search.worker.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['src/lib/search.worker.js'],
    languageOptions: { globals: globals.worker },
  },
  {
    files: ['*.js', '**/*.mjs', 'src/**/*.server.js'],
    languageOptions: { globals: globals.node },
  },
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-unused-vars': ['error', { ignoreRestSiblings: true }],
    },
  },
]);
