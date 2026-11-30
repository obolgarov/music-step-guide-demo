# Music Step Guide: instructions for coding agents

Read `README.md` (how to run and the architecture rules) and `plan.md` (the development plan,
domain model, glossary and UX) before making changes.

## Directory READMEs (required)

Every directory under `src/` (except `__test__/` folders) has a `README.md` explaining what it is
for and how it fits with the rest of the app. People read these to understand the code; agents
write them. See plan.md, section 4.5.

- When you **create a directory**, create its `README.md` in the same change.
- When you **change a directory's purpose, main files, public API or connections**, update its
  `README.md` (and the README of any directory whose "how it fits" description changes).
- Describe what is there **now**: no plans, history or task notes. Keep it short and factual, use
  the glossary's terms, name the main files, and link related directories instead of repeating code.
- **Feature slices** (`src/features/<name>/`) use these sections: a one or two sentence purpose,
  "What the user can do", "How it fits" (depends on / used by), "Public API" (what `index.ts`
  exports) and "Main files".
- `src/__test__/directoryReadmes.test.ts` fails when a directory has no README.

## Other conventions

- Use pnpm for every command (`pnpm test`, `pnpm lint`, `pnpm check`, `pnpm test:e2e`).
- Names come from the glossary in plan.md, section 3.0. Add new domain terms there first.
- Build only what the current phase needs. No placeholder fields, options or comments for future
  features (e.g. `// later: …`); the roadmap lives in plan.md.
- Unit and integration tests go in a `__test__/` folder next to the files they test;
  integration tests end in `.integration.test.ts`.
- Before finishing, run `pnpm lint`, `pnpm check` and `pnpm test`.
