# Choreography

What happens when in a track: the steps placed in it and its song sections. It saves and loads
choreographies, and shows them in the step reel; editing them comes in phases 5 and 6.

## Use cases

- [step-reel/](step-reel/): what the user sees while practising: the step reel that follows the
  playback, and jumping to a step by pressing its card.
- [data/](data/): `ChoreographyRepository` and the built-in default choreographies.

## How it fits

- Depends on: [domain/choreography](../../domain/choreography/),
  [infrastructure/storage](../../infrastructure/storage/) and [shared](../../shared/).
- Used by: the composition root in [app/](../../app/), and [tracks](../tracks/) (the track page
  shows the step reel; deleting a track deletes its choreography).

## Public API

- `StepReel`: the step reel view (props: `choreography`, `danceSteps`, `playhead`, `onJump`).
- `ChoreographyRepository`: load, save, reset and delete a track's choreography.
- `loadDefaultChoreographies`: the built-in default choreographies, for the composition root.
