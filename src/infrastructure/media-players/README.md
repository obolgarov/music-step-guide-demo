# infrastructure/media-players

Playing any kind of track source behind one interface. It knows the media domain (`TrackSource`,
`Seconds`) but nothing about features.

- `MediaPlayer.ts`: the `MediaPlayer` interface every player implements (mount, play, pause,
  seek, duration, status and time events), `PlaybackStatus`, and `TrackSourceAdapter`: everything
  needed for one kind of track source (link parser, `lookUpTrack` and player factory), with its
  `TrackLookupResult`.
- `PlayerRegistry.ts`: the supported kinds of track source. `parseLink(link)` turns a pasted link
  into a `TrackSource`; `lookUpTrack(source)` checks it can be played and finds its title;
  `createPlayer(source)` creates the right player. Supporting a new kind means writing an adapter
  and adding it in `createPlayerRegistry()`.
- `ListenerSet.ts`: a small helper players use to notify listeners.
- [youtube/](youtube/): the YouTube adapter.

Import through `index.ts`. Used by [tracks](../../features/tracks/) (`Playback`, adding tracks),
created in the composition root, and faked in [test-support](../../test-support/).
