import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';
import svelteConfig from './svelte.config.js';

/**
 * Architecture rules (PLAN.md, section 4.2.3). Imports point down:
 *   app → features → infrastructure → domain, and any layer may use shared.
 * Within those layers:
 * - another feature is used only through its index.ts (`@/features/tracks`), never its files;
 * - a domain imports another domain only in its translation files (`from<Other>.ts`);
 * - infrastructure and shared know nothing about features or the app.
 */
const DOMAINS = ['media', 'choreography'];

const featureThroughItsIndexOnly = {
  group: ['@/features/*/**'],
  message:
    "Use another feature through its index.ts (e.g. '@/features/tracks'). Inside a feature, use relative imports.",
};

/** One `no-restricted-imports` rule from a list of { group, message } patterns. */
function restrictImports(...patterns) {
  return { 'no-restricted-imports': ['error', { patterns }] };
}

const notAbove = (layers, message) => ({
  group: layers.flatMap((layer) => [`@/${layer}`, `@/${layer}/**`]),
  message,
});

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

  // Everything in src/: other features only through their index.ts.
  {
    files: ['src/**/*.{ts,svelte}'],
    rules: restrictImports(featureThroughItsIndexOnly),
  },

  // Features: no imports from the app.
  {
    files: ['src/features/**/*.{ts,svelte}'],
    ignores: ['src/**/__test__/**'],
    rules: restrictImports(
      featureThroughItsIndexOnly,
      notAbove(
        ['app'],
        'Features must not depend on the app. The app provides their dependencies.',
      ),
    ),
  },

  // Infrastructure: generic technical pieces, no feature or app knowledge.
  {
    files: ['src/infrastructure/**/*.ts'],
    ignores: ['src/**/__test__/**'],
    rules: restrictImports(
      notAbove(
        ['features', 'app', 'test-support'],
        'Infrastructure is generic: it knows nothing about features or the app.',
      ),
    ),
  },

  // Shared: generic helpers, nothing app-specific.
  {
    files: ['src/shared/**/*.{ts,svelte}'],
    ignores: ['src/**/__test__/**'],
    rules: restrictImports(
      notAbove(
        ['domain', 'features', 'infrastructure', 'app', 'test-support'],
        'Shared code is generic: it takes plain values and knows nothing about the app.',
      ),
    ),
  },

  // Domain: business rules only, and other domains only through translation files.
  ...DOMAINS.map((domain) => ({
    files: [`src/domain/${domain}/**/*.ts`],
    ignores: [`src/domain/${domain}/from*.ts`, 'src/**/__test__/**'],
    rules: restrictImports(
      {
        group: ['svelte', 'svelte/*'],
        message: 'The domain is framework-free: no Svelte imports.',
      },
      notAbove(
        ['features', 'infrastructure', 'app', 'shared', 'test-support'],
        'The domain holds business rules only: no features, infrastructure, app or shared code.',
      ),
      {
        group: DOMAINS.filter((other) => other !== domain).flatMap((other) => [
          `@/domain/${other}`,
          `@/domain/${other}/**`,
        ]),
        message: `Use another domain's types only in a translation file (src/domain/${domain}/from<Other>.ts).`,
      },
    ),
  })),

  // Translation files: still domain code, but they may use other domains.
  {
    files: ['src/domain/*/from*.ts'],
    rules: restrictImports(
      {
        group: ['svelte', 'svelte/*'],
        message: 'The domain is framework-free: no Svelte imports.',
      },
      notAbove(
        ['features', 'infrastructure', 'app', 'shared', 'test-support'],
        'The domain holds business rules only: no features, infrastructure, app or shared code.',
      ),
    ),
  },
);
