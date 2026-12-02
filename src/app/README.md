# app

Starts the app and ties the features together. It contains no feature logic itself.

- `App.svelte`: the root view. Provides each feature's dependencies and renders the page for the
  current route inside the app layout.
- `routes.ts`: the route table, mapping each URL pattern (after the `#`) to a view from a
  feature's `index.ts`. Being in this table is what makes a view a page.
- `createDependencies.ts`: the composition root. `createDependencies()` builds the repositories on
  a storage backend (running storage migrations), loads each feature's built-in data, and creates
  the player registry. `featureContexts()` turns that into the dependencies each feature declared
  in its `dependencies.ts` (tracks and step catalog), as Svelte context entries.
- `NotFoundPage.svelte`: shown for unknown paths.

Subdirectories: [router/](router/) (hash routing), [layout/](layout/) (the frame around every
page) and [styles/](styles/) (design tokens and global CSS). `__test__/builtInData.test.ts` checks
that the built-in data of all features fits together.
