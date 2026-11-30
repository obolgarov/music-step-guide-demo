# Playback

Plays a track and reports where playback is, for whichever kind of track source it is. Other
features use it to show a track's player and to follow or control the playhead.

## What the user can do

See and play a track's video through its embedded player (YouTube's own controls), with a
loading message while it starts and a readable message if it can't play.

## How it fits

- Depends on: [domain/media](../../domain/media/) (`TrackSource`) and
  [domain/shared](../../domain/shared/) (`Seconds`).
- Used by: [app/dependencies.ts](../../app/dependencies.ts), which creates the
  `PlayerRegistry`; the [track library](../track-library/) (recognising and looking up links);
  the temporary [playback test page](../playback-test/); and [test-support/](../../test-support/)
  for the fake player.

## Public API

- `PlayerRegistry` / `createPlayerRegistry()`: the supported kinds of track source.
  `parseLink(link)` turns a pasted link into a `TrackSource`; `lookUpTrack(source)` checks it can
  be played and finds its title (`TrackLookupResult`); `createPlayer(source)` creates the right
  `MediaPlayer`. Pages get it as `useDependencies().playerRegistry`.
- `Playback`: reactive playback state for one track (`status`, `currentTime`, `duration`,
  `isPlaying`) with `play()`, `pause()`, `togglePlay()` and `seekTo()`. Create it with
  `new Playback(playerRegistry.createPlayer(source), source)`.
- `PlayerHost`: shows a `Playback`'s player at 16:9 and destroys it when removed.
- `MediaPlayer`, `TrackSourceAdapter`, `PlaybackStatus`, `Unsubscribe`, `ListenerSet`: the
  interfaces and helper for writing a player adapter.
- `parseYouTubeLink`: recognises YouTube links.

## Main files

- `MediaPlayer.ts`: the `MediaPlayer` interface every player implements, and `TrackSourceAdapter`
  (link parser, track lookup and player factory for one kind of track source).
- `PlayerRegistry.ts`: the list of adapters. Supporting a new kind of track source means writing
  an adapter and adding it in `createPlayerRegistry()`.
- `Playback.svelte.ts`, `PlayerHost.svelte`: the UI-facing state and component.
- `ListenerSet.ts`: a small helper players use to notify listeners.
- [youtube/](youtube/): the YouTube adapter.
