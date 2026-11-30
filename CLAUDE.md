# Music Step Guide: instructions for coding agents

Read `README.md` (how to run and the architecture rules) and `PLAN.md` (the development plan,
domain model, glossary and UX) before making changes.

## Directory READMEs (required)

Every directory under `src/` (except `__test__/` folders) has a `README.md` explaining what it is
for and how it fits with the rest of the app. People read these to understand the code; agents
write them. See PLAN.md, section 4.5.

- When you **create a directory**, create its `README.md` in the same change.
- When you **change a directory's purpose, main files, public API or connections**, update its
  `README.md` (and the README of any directory whose "how it fits" description changes).
- Describe what is there **now**: no plans, history or task notes. Keep it short and factual, use
  the glossary's terms, name the main files, and link related directories instead of repeating code.
- **Feature slices** (`src/features/<name>/`) use these sections: a one or two sentence purpose,
  "What the user can do", "How it fits" (depends on / used by), "Public API" (what `index.ts`
  exports) and "Main files".
- `src/__test__/directoryReadmes.test.ts` fails when a directory has no README.

## Architecture (PLAN.md, section 4)

- The root of `src/` is architectural layers: `app`, `domain`, `features`, `infrastructure`,
  `shared`, `test-support`. Inside them, code is grouped by what the app does.
- `domain/<name>/`: business rules only (plain TypeScript). Each domain owns its types; a domain
  imports another domain only in its translation files (`from<Other>.ts`).
- `features/<feature>/<use-case>/`: one folder per use case (verb–noun, e.g. `add-track/`) holding
  its logic, views, state and tests; folders named after what the user sees (e.g. `track-list/`)
  hold views and state several use cases share. Each feature has `data/` (repository, built-in
  data), `dependencies.ts` and `index.ts`.
- Every Svelte file is a view. Only the route table (`app/routes.ts`) makes a view a page.
- `infrastructure/` holds generic technical pieces with no feature knowledge.
- Imports point down (`app` → `features` → `infrastructure` → `domain`; `shared` anywhere);
  features import each other only through `index.ts`, never in a cycle.
- ESLint enforces the import rules; don't silence them. If a rule gets in the way, the code
  probably belongs in a different layer or feature.

## Other conventions

- Use pnpm for every command (`pnpm test`, `pnpm lint`, `pnpm check`, `pnpm test:e2e`).
- Names come from the glossary in PLAN.md, section 3.0. Add new domain terms there first.
- Build only what the current phase needs. No placeholder fields, options or comments for future
  features (e.g. `// later: …`); the roadmap lives in PLAN.md.
- Unit and integration tests go in a `__test__/` folder next to the files they test;
  integration tests end in `.integration.test.ts`. Non-test helpers used by tests (stubs, shared
  suites, fixture components) may live in `__test__/` too.
- Before finishing, run `pnpm lint`, `pnpm check` and `pnpm test`.
