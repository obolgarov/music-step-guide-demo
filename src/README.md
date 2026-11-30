# src

All application code. It is organised in vertical slices: features are grouped by what the user
does, and everything they share is split into a small number of supporting areas.

| Directory                          | Purpose                                                                 |
| ---------------------------------- | ----------------------------------------------------------------------- |
| [app/](app/)                       | Startup wiring, routing, the app layout, global styles                  |
| [features/](features/)             | One folder per feature slice (pages and their logic)                    |
| [domain/](domain/)                 | The domain model in plain TypeScript: tracks, dance steps, choreography |
| [infrastructure/](infrastructure/) | Storage backends, repositories, and loading of built-in data            |
| [built-in/](built-in/)             | Static data files for everything that ships with the app                |
| [shared/](shared/)                 | Generic UI components used by several features                          |
| [test-support/](test-support/)     | Helpers shared by tests                                                 |

Dependencies point one way: `app` → `features` → `domain` / `infrastructure` → `domain`. The
domain depends on nothing else (enforced by ESLint).

- `main.ts`: entry point. Creates the dependencies, then mounts the app.
- `test-setup.ts`: runs before every test file (jest-dom matchers, cleanup between tests).
- `__test__/directoryReadmes.test.ts`: checks that every directory has a README like this one.
