# tracks/data

Saving and loading the user's track list.

- `TrackRepository.ts`: the track list. Built-in tracks are in it from the start, as if added
  first, and can be renamed (new titles stored under `builtInTrackTitles`) but not deleted. Added
  tracks can be renamed and deleted (stored under `userTracks`). Also defines `NewTrack`.
- `parseTrack.ts`: checks unknown data (stored or built-in) and turns it into a `Track`.
- `loadBuiltInTracks.ts`: loads and checks [built-in/tracks.json](built-in/).

Uses a `KeyValueStore` from [infrastructure/storage](../../../infrastructure/storage/), chosen by
the composition root.
