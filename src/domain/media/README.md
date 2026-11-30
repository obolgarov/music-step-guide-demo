# domain/media

What can be played.

- `Track.ts`: `Track` (a piece of music a choreography is made for; `origin` says whether it's
  built in or was added by the user), `TrackId` and `TrackSource` (where its media comes from: a
  YouTube video for now).
- `Seconds.ts`: `Seconds`, time from the start of a track, the unit of time for playback.

Media knows nothing about other domains. The choreography domain translates media types into its
own (see [choreography/fromMedia.ts](../choreography/fromMedia.ts)).
