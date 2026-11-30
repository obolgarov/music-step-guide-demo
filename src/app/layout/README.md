# app/layout

The app layout: the frame around every page ("App layout" in the glossary).

- `AppLayout.svelte`: the app header with the app name and main navigation (Tracks, Step
  catalog, the temporary Playback test, with the current page marked), and the main content area
  that the current page renders into. Links use the paths from `shared/paths.ts`.

Used by `App.svelte`. Each page arranges its own content inside this frame.
