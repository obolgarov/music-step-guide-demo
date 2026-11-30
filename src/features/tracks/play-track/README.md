# tracks/play-track

Playing a track and following where playback is.

- `Playback.svelte.ts`: playback of one track as reactive state for views: `status`, `currentTime`
  (the playhead, in media `Seconds`), `duration`, `isPlaying`, with `play()`, `pause()`,
  `togglePlay()` and `seekTo()`. Create it with
  `new Playback(playerRegistry.createPlayer(source), source)`.
- `PlayerHost.svelte`: shows a `Playback`'s player at 16:9, with a loading message until it's
  ready and an error message if it can't play. Destroys the player when removed.

Works the same for every kind of track source, through the `MediaPlayer` interface in
[infrastructure/media-players](../../../infrastructure/media-players/). Used by the temporary
[playback test page](../playback-test/).
