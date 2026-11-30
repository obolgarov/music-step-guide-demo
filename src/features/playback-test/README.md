# Playback test (temporary)

A manual test page for trying out playback by hand at `#/dev/playback`. It is temporary: it
exists until the track page plays tracks, and has no automated tests.

## What the user can do

- Paste a link and see whether the player registry recognises it, then load it.
- Load a track from the library (built-in or user).
- Play, pause, skip ±5 s, jump to a time, and watch the status, playhead and duration.
- For library tracks: see the active step, next step (with countdown) and song section from the
  track's choreography update live, and jump to any step or song section.
- Watch a log of status changes.

## How it fits

- Depends on: [playback/](../playback/) (`Playback`, `PlayerHost`, the player registry),
  the repositories through `useDependencies()`, and [domain/](../../domain/).
- Used by: the `/dev/playback` route in [app/routes.ts](../../app/routes.ts) and a "Playback
  test" link in the main navigation.

## Public API

- `PlaybackTestPage`: the page component.

## Main files

- `PlaybackTestPage.svelte`: the whole page.
