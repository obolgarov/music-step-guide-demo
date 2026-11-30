# Choreography

What happens when in a track: the steps placed in it and its song sections. It shows a track's
steps in the step reel while it plays and its song sections as chips, lets the user add, edit,
move and delete both right there, and saves every change.

## Use cases

- [steps-panel/](steps-panel/): what the track page shows: the step reel with its editing actions.
- [step-reel/](step-reel/): the step reel and its step cards, following the playback.
- [step-editor/](step-editor/): the sheet for adding or editing one step.
- [add-step/](add-step/), [edit-step/](edit-step/), [move-step/](move-step/),
  [delete-step/](delete-step/): changing the steps.
- [song-sections/](song-sections/): the song sections bar (chips) and the song section editor.
- [add-song-section/](add-song-section/), [edit-song-section/](edit-song-section/),
  [delete-song-section/](delete-song-section/): changing the song sections.
- [reset-choreography/](reset-choreography/): bring back a built-in track's default steps and
  song sections.
- [track-choreography/](track-choreography/): the choreography being practised, as state shared by
  the above; saves every change.
- [data/](data/): `ChoreographyRepository` and the built-in default choreographies.

## How it fits

- Depends on: [domain/choreography](../../domain/choreography/),
  [infrastructure/storage](../../infrastructure/storage/) and [shared](../../shared/).
- Used by: the composition root in [app/](../../app/), and [tracks](../tracks/) (the track page
  shows the song sections bar, the steps panel and the reset option; deleting a track deletes its
  choreography).

## Public API

- `TrackChoreography`: load and change a track's choreography (see track-choreography/).
- `StepsPanel`: the steps view for the track page.
- `SongSectionsBar`: the song sections view for the track page.
- `ResetChoreographyConfirmation`: the confirmation shown before resetting to the default.
- `ChoreographyRepository`, `loadDefaultChoreographies`: data access, for the composition root.
