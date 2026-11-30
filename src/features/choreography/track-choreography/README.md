# choreography/track-choreography

The choreography of the track being practised, shared by the reel and the editing use cases.

- `TrackChoreography.svelte.ts`: reactive state holding the current `choreography`, whether the
  track has a default (`hasDefault`, built-in tracks) and whether it has been changed
  (`hasOverride`). Its methods run the use cases (add, edit, move and delete a step; add, edit and
  delete a song section; reset to default). Every change is saved straight away; for a built-in
  track, the first change creates its override. A change that isn't allowed (e.g. overlapping
  song sections) leaves the choreography as it was, and the method returns the problem
  (`ChangeProblem`) so the view that asked can show it. Create it with
  `TrackChoreography.load(choreographyRepository, trackId)`.
