import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';
import svelteConfig from './svelte.config.js';

/**
 * Architecture rules (see PLAN.md, section 4):
 * - Code outside a feature slice may only import the slice's public `index.ts`
 *   (`@/features/track-page`), never its internal files.
 * - The domain is plain TypeScript: no Svelte, no features, no infrastructure, no app wiring.
 */
const importFromSlicePublicApiOnly = {
  group: ['@/features/*/*'],
  message:
    "Import a feature slice through its public index.ts (e.g. '@/features/track-page'), not its internal files.",
};

export default ts.config(
  { ignores: ['dist/', 'coverage/', 'test-results/', 'playwright-report/'] },

  js.configs.recommended,
  ...ts.configs.recommended,
  ...svelte.configs.recommended,
  prettier,
  ...svelte.configs.prettier,

  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },

  {
    files: ['**/*.svelte', '**/*.svelte.ts'],
    languageOptions: {
      parserOptions: {
        projectService: true,
        extraFileExtensions: ['.svelte'],
        parser: ts.parser,
        svelteConfig,
      },
    },
  },

  {
    files: ['src/**/*.{ts,svelte}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [importFromSlicePublicApiOnly] }],
    },
  },

  {
    files: ['src/shared/**/*.{ts,svelte}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/domain/**', '@/features/**', '@/infrastructure/**', '@/app/**'],
              message:
                'Shared UI is generic: it takes plain props and knows nothing about the domain.',
            },
          ],
        },
      ],
    },
  },

  {
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['svelte', 'svelte/*'],
              message: 'The domain is framework-free: no Svelte imports.',
            },
            {
              group: ['@/features/**', '@/infrastructure/**', '@/app/**', '@/shared/**'],
              message:
                'The domain must not depend on features, infrastructure, app wiring or UI code.',
            },
          ],
        },
      ],
    },
  },
);
