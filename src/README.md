# src

All application code. The top level is the architecture; inside each layer, code is grouped by
what the app does (PLAN.md, section 4).

| Directory                          | Purpose                                                                 |
| ---------------------------------- | ----------------------------------------------------------------------- |
| [app/](app/)                       | Startup, router and route table, app layout, styles, composition root   |
| [domain/](domain/)                 | Business rules only, per domain: media and choreography                 |
| [features/](features/)             | What the app can do: features made of use cases                         |
| [infrastructure/](infrastructure/) | Generic technical pieces (storage, media players), no feature knowledge |
| [shared/](shared/)                 | Generic helpers and UI used anywhere                                    |
| [test-support/](test-support/)     | Helpers shared by tests                                                 |

Imports point down: `app` → `features` → `infrastructure` → `domain`, and any layer may use
`shared`. ESLint enforces this (see `eslint.config.js`).

- `main.ts`: entry point. Creates the dependencies, then mounts the app.
- `__test__/directoryReadmes.test.ts`: checks that every directory has a README like this one.
