# tracks/rename-track

Giving any track a new title, right in its card.

- `renameTrack.ts`: the use case. A built-in track's new title is saved in the browser; the
  built-in data never changes.
- `RenameTrackForm.svelte`: the in-card form: a title field (focused when shown), Save (disabled
  for an empty title) and Cancel (also Escape).

Shown by `TrackCard` in [track-list](../track-list/) when the user chooses Rename.
