# domain/media

What can be played.

- `Track.ts`: `Track` (a piece of music a choreography is made for, built-in or user-added) and
  `TrackSource` (where its media comes from: a YouTube video for now). New kinds of source are
  added as new `TrackSource` variants, each with its own player adapter.

Stored and loaded by `TrackRepository` in [infrastructure/repositories/](../../infrastructure/repositories/).
