# app/layout

The app layout: the frame around every page ("App layout" in the glossary).

- `AppLayout.svelte`: the app header with the app name and main navigation (Tracks, Step
  catalog, with the current page marked), and the main content area that the current page
  renders into.

Used by `App.svelte`. Each page arranges its own content inside this frame (for example, the
track page's two-column layout lives in `TrackPage.svelte`).
