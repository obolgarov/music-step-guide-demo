# tracks/play-track

Playing a track, controlling it, and following where playback is.

- `Playback.svelte.ts`: playback of one track as reactive state for views: `status`, `currentTime`
  (the playhead, in media `Seconds`), `duration`, `isPlaying`, with `play()`, `pause()`,
  `togglePlay()` and `seekTo()`. Create it with
  `new Playback(playerRegistry.createPlayer(source), source)`.
- `PlayerHost.svelte`: shows a `Playback`'s player at 16:9, with a loading message until it's
  ready and an error message if it can't play. Destroys the player when removed.
- `PlaybackControls.svelte`: play/pause, the time ("0:42 / 3:58") and a seek bar (a native range
  input, so it works with the keyboard and screen readers) that can show `markers`, e.g. a tick
  where each step starts. Disabled until the player is ready.

Works the same for every kind of track source, through the `MediaPlayer` interface in
[infrastructure/media-players](../../../infrastructure/media-players/). Used by the
[track page](../track-page/).
