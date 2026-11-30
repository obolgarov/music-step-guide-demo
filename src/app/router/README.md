# app/router

A minimal hash router. Routes are read from the URL hash (`#/track/abc`), so the static build
works on any host without server rewrite rules.

- `matchRoute.ts`: pure function that matches a path against route patterns like
  `/track/:trackId` and extracts the parameters.
- `hashLocation.svelte.ts`: reactive current path, updated on every `hashchange`.

Used by `App.svelte`. Links are built with the paths in [shared/paths.ts](../../shared/paths.ts).
