# app/router

A minimal hash router. Routes are read from the URL hash (`#/track/abc`), so the static build
works on any host without server rewrite rules.

- `matchRoute.ts`: pure function that matches a path against route patterns like
  `/track/:trackId` and extracts the parameters.
- `hashLocation.svelte.ts`: reactive current path, updated on every `hashchange`.

Used by `App.svelte`. Pages link to each other with plain `<a href="#/...">` links.
