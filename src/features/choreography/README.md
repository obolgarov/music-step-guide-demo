# Choreography

What happens when in a track: the steps placed in it and its song sections. For now this feature
only saves and loads choreographies; following and editing them on the track page come next.

## Use cases

- [data/](data/): `ChoreographyRepository` and the built-in default choreographies.

## How it fits

- Depends on: [domain/choreography](../../domain/choreography/) and
  [infrastructure/storage](../../infrastructure/storage/).
- Used by: the composition root in [app/](../../app/), and [tracks](../tracks/) (deleting a
  track deletes its choreography; the test page shows a track's steps).

## Public API

- `ChoreographyRepository`: load, save, reset and delete a track's choreography.
- `loadDefaultChoreographies`: the built-in default choreographies, for the composition root.
