# Music Step Guide

A static web app that plays a music track (YouTube in v1) and shows which dance step to do at
each moment. Steps and song sections can be edited right on the track page and are saved in the
browser. There is no server and no login.

See [plan.md](plan.md) for the full development plan, domain model and UX design.

## Getting started

Requires Node 22 (see `.nvmrc`) and [pnpm](https://pnpm.io). The pnpm version is pinned in
`package.json` (`packageManager`); with Corepack you can run `corepack enable` to use it
automatically. Use pnpm for every command; `npm` and `yarn` would ignore the lockfile.

```sh
pnpm install
pnpm exec playwright install chromium   # once, for end-to-end tests
pnpm dev                                # http://localhost:5173
```

| Command                 | What it does                                            |
| ----------------------- | ------------------------------------------------------- |
| `pnpm dev`              | Start the development server                            |
| `pnpm build`            | Build the static site into `dist/`                      |
| `pnpm preview`          | Serve the production build locally                      |
| `pnpm check`            | Type-check TypeScript and Svelte files                  |
| `pnpm lint`             | ESLint (including architecture rules) and Prettier      |
| `pnpm format`           | Format all files with Prettier                          |
| `pnpm test`             | Unit and integration tests (Vitest)                     |
| `pnpm test:unit`        | Unit tests only                                         |
| `pnpm test:integration` | Integration tests only                                  |
| `pnpm test:e2e`         | End-to-end tests (Playwright, desktop and mobile sizes) |

## Deploying

`pnpm build` produces a fully static site in `dist/`. Upload it to any static host. Asset paths
are relative and routing uses the URL hash (`#/catalog`), so it works from any folder and needs
no server rewrite rules.

## Tech stack

Svelte 5 (runes), TypeScript (strict), Vite, pnpm, plain CSS with design tokens, Vitest with Testing
Library, Playwright, ESLint and Prettier.

## Architecture

Code is organised in **vertical slices**: grouped by what the user does, not by technical layer.

```
src/
  app/              startup wiring (dependencies), routing, app layout, global styles and design tokens
  features/         one folder per feature slice, e.g. track-page/, step-catalog/
  domain/           framework-free TypeScript domain model
  infrastructure/   storage backends, repositories, loading of built-in data
  built-in/         static data files for built-in tracks, steps and choreographies
  test-support/     helpers shared by tests
  shared/ui/        generic, domain-free UI components (when first needed)
```

**Every directory under `src/` has a `README.md`** explaining its purpose and how it fits with
the rest of the app. Start with [src/README.md](src/README.md). These READMEs are written and
kept up to date by coding agents (see [CLAUDE.md](CLAUDE.md)), and a test fails if one is
missing.

Rules (enforced by ESLint where possible):

- **Import a slice through its public `index.ts`** (`@/features/track-page`), never its internal
  files. Inside a slice, use relative imports.
- **The domain is plain TypeScript**: no Svelte, and no imports from features, infrastructure,
  app or UI code.
- **Use the `@/` alias** (points to `src/`) to import from another area.
- **Names come from the glossary** in [plan.md, section 3.0](plan.md#30-glossary-shared-vocabulary).

### Adding a feature

1. Create `src/features/<feature-name>/` with its components and state (`*.svelte.ts`).
2. Export only what other code needs from `src/features/<feature-name>/index.ts`.
3. If the feature adds a page, add a route in `src/app/routes.ts`.
4. Put domain rules in `src/domain/`. Put unit and component tests in a `__test__/` folder next to
   the files they test (e.g. `src/app/router/__test__/matchRoute.test.ts`).
5. Add new domain terms to the glossary.
6. Write the slice's `README.md` using the feature template (plan.md, section 4.5).

### Styling

Colours, spacing, type and shapes are defined once as CSS variables in
`src/app/styles/tokens.css` (with a dark theme). Components use those variables and keep their
own styles scoped in their `.svelte` file. The wide two-column layout starts at 900px.
