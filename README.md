# Music Step Guide

A static web app that plays a music track (YouTube in v1) and shows which dance step to do at
each moment. Steps and song sections can be edited right on the track page and are saved in the
browser. There is no server and no login.

See [plan.md](plan.md) for the full development plan, domain model and UX design.

## Getting started

Requires Node 22 (see `.nvmrc`).

```sh
npm install
npx playwright install chromium   # once, for end-to-end tests
npm run dev                       # http://localhost:5173
```

| Command            | What it does                                            |
| ------------------ | ------------------------------------------------------- |
| `npm run dev`      | Start the development server                            |
| `npm run build`    | Build the static site into `dist/`                      |
| `npm run preview`  | Serve the production build locally                      |
| `npm run check`    | Type-check TypeScript and Svelte files                  |
| `npm run lint`     | ESLint (including architecture rules) and Prettier      |
| `npm run format`   | Format all files with Prettier                          |
| `npm test`         | Unit and component tests (Vitest)                       |
| `npm run test:e2e` | End-to-end tests (Playwright, desktop and mobile sizes) |

## Deploying

`npm run build` produces a fully static site in `dist/`. Upload it to any static host. Asset paths
are relative and routing uses the URL hash (`#/catalog`), so it works from any folder and needs
no server rewrite rules.

## Tech stack

Svelte 5 (runes), TypeScript (strict), Vite, plain CSS with design tokens, Vitest with Testing
Library, Playwright, ESLint and Prettier.

## Architecture

Code is organised in **vertical slices**: grouped by what the user does, not by technical layer.

```
src/
  app/              app shell, routing, global styles and design tokens
  features/         one folder per feature slice, e.g. track-page/, step-catalog/
  domain/           framework-free TypeScript domain model (from phase 1)
  infrastructure/   storage backends and repositories (from phase 1)
  shared/ui/        generic, domain-free UI components (when first needed)
  built-in/         static data files for built-in tracks, steps and choreographies (from phase 1)
```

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
4. Put domain rules in `src/domain/`, with tests next to them.
5. Add new domain terms to the glossary.

### Styling

Colours, spacing, type and shapes are defined once as CSS variables in
`src/app/styles/tokens.css` (with a dark theme). Components use those variables and keep their
own styles scoped in their `.svelte` file. The wide two-column layout starts at 900px.
