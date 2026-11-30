# app

The code that starts the app and holds the features together. It contains no
feature logic itself.

- `App.svelte`: the root component. Provides the dependencies to all pages and renders the page
  for the current route inside the app layout.
- `dependencies.ts`: the composition root. `createDependencies()` builds the repositories on top
  of a storage backend, runs storage migrations, and creates the player registry. Pages read them with `useDependencies()`;
  tests can pass their own (see [test-support/](../test-support/)).
- `routes.ts`: the route table, mapping each URL path (after the `#`) to a feature page.
- `NotFoundPage.svelte`: shown for unknown paths.

Subdirectories: [router/](router/) (hash routing), [layout/](layout/) (the frame around every
page) and [styles/](styles/) (design tokens and global CSS).
