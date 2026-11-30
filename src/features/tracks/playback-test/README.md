# tracks/playback-test (temporary)

A manual test page for trying out playback by hand at `#/dev/playback`. It is temporary: it
exists until the track page plays tracks, and has no automated tests.

- `PlaybackTestPage.svelte`: paste a link and see whether it's recognised, or load a track from
  the list; play, pause, skip ±5 s, jump to a time, and watch the status, playhead and duration.
  For tracks with a choreography it shows the active step, next step (with countdown) and song
  section live, translating the playhead into choreography time, and lets you jump to any step or
  song section. A log shows status changes.

Uses [play-track](../play-track/), the tracks dependencies, and the
[step catalog](../../step-catalog/)'s dependencies for dance step names.
