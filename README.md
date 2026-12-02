# Music Step Guide

A static web app that plays a music track (YouTube in v1) and shows which dance step to do at
each moment. Steps and song sections can be edited right on the track page and are saved in the
browser. There is no server and no login.

See [PLAN.md](PLAN.md) for the full development plan, domain model and UX design.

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

The app is published to GitHub Pages at <https://obolgarov.github.io/music-step-guide-demo/>.
Every push to `main` runs the CI checks and, if they pass, builds and deploys the site
(`.github/workflows/deploy.yml`). It can also be started by hand from the repository's Actions tab.

`pnpm build` produces a fully static site in `dist/`, so any other static host works too. Asset
paths are relative and routing uses the URL hash (`#/catalog`), so it works from any folder and
needs no server rewrite rules.

## Tech stack

Svelte 5 (runes), TypeScript (strict), Vite, pnpm, plain CSS with design tokens, Vitest with Testing
Library, Playwright, ESLint and Prettier.

## Architecture

The top level of `src/` is the architecture; inside each layer, code is grouped by what the app
does. The full description is in [PLAN.md, section 4](PLAN.md#4-architecture).

```
src/
  app/              startup, router and route table, app layout, styles, composition root
  domain/           business rules only: media/, choreography/
  features/         what the app can do: tracks/, choreography/, step-catalog/
  infrastructure/   generic technical pieces: storage/, media-players/
  shared/           generic helpers and UI: ui/, paths.ts, formatTime.ts, …
  test-support/     helpers shared by tests
```

A feature is a system made of **use cases**, one folder each, named verb–noun (`add-track/`),
holding the use case's logic, views, state and tests. Folders named after what the user sees
(`track-list/`) hold views and state several use cases share. Each feature also has `data/`
(repository and built-in data), `dependencies.ts` (what it needs from the outside) and `index.ts`
(its public API). Every Svelte file is a view; only the route table in `app/routes.ts` makes a
view a page.

**Every directory under `src/` has a `README.md`** explaining its purpose and how it fits with
the rest of the app. Start with [src/README.md](src/README.md). These READMEs are written and
kept up to date by coding agents (see [CLAUDE.md](CLAUDE.md)), and a test fails if one is
missing.

Rules (enforced by ESLint):

- **Imports point down:** `app` → `features` → `infrastructure` → `domain`; any layer may use
  `shared`, which knows nothing about the app.
- **Use another feature through its `index.ts`** (`@/features/tracks`), never its files, and never
  in a cycle. Inside a feature, use relative imports.
- **Domains own their types.** A domain uses another domain's types only in its translation files
  (`from<Other>.ts`).
- **Use the `@/` alias** (points to `src/`) to import from another area.
- **Names come from the glossary** in [PLAN.md, section 3.0](PLAN.md#30-glossary-shared-vocabulary).

### Adding to a feature

1. Add a use case folder to the feature, e.g. `src/features/tracks/reset-track-title/`, with the
   use case function, its views and state, and tests in `__test__/`.
2. Export what other code needs from the feature's `index.ts`.
3. If it adds a page, add a route in `src/app/routes.ts` and a path in `src/shared/paths.ts`.
4. Put new business rules in `src/domain/`, and new domain terms in the glossary.
5. Write the folder's `README.md` and update the feature's README (PLAN.md, section 4.5).

### Styling

Colours, spacing, type and shapes are defined once as CSS variables in
`src/app/styles/tokens.css` (with a dark theme). Components use those variables and keep their
own styles scoped in their `.svelte` file. The wide two-column layout starts at 900px.
