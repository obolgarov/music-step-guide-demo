# tracks/delete-track

Deleting a track the user added. Built-in tracks can't be deleted.

- `deleteTrack.ts`: the use case: deletes the track and its choreography (steps and song
  sections), using the choreography feature's repository.
- `DeleteTrackConfirmation.svelte`: "Delete “…” and all its steps?" with Delete and Cancel.

Shown by `TrackCard` in [track-list](../track-list/) when the user chooses Delete.
