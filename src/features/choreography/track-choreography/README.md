# choreography/track-choreography

The choreography of the track being practised, shared by the reel and the editing use cases.

- `TrackChoreography.svelte.ts`: reactive state holding the current `choreography`, whether the
  track has a default (`hasDefault`, built-in tracks) and whether it has been changed
  (`hasOverride`), and the `problem` from the last change if it couldn't be made. Its methods run
  the use cases (add, edit, move and delete a step; reset to default). Every change is saved
  straight away; for a built-in track, the first change creates its override. Create it with
  `TrackChoreography.load(choreographyRepository, trackId)`.
