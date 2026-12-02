# domain/choreography

What happens when in a track, and the vocabulary it's written in.

- `Choreography.ts`: the `Choreography` aggregate, one per track (`TrackId` is choreography's own
  name for it), holding its step placements and song sections. It is immutable (every change
  returns a new one) and checks its rules on every change: times are numbers ≥ 0; steps sorted by
  time; song sections sorted, named, ending after they start and not overlapping. It answers
  playback questions: `activeStepAt(time)` (the most recently started step), `nextStepAfter(time)`
  and `songSectionAt(time)`. `countStepsUsing(danceStepId)` and `unnameStepsUsing(danceStepId)`
  support deleting a dance step without losing its placements. `toData()` / `fromData()` convert to
  and from plain data.
- `StepPlacement.ts`: a point in a track where a step starts (`StepTime`, seconds). It has only a
  start time, no duration. Without a `danceStepId` it is an unnamed step.
- `SongSection.ts`: a named part of the song (Intro, Chorus…) with a start and end time.
- `DanceStep.ts`: an entry in the step catalog (name, image, description) and its `ImageSource`.
- `fromMedia.ts`: translations from the media domain: `trackIdFromMedia`, `stepTimeFromMedia`,
  `stepTimeToMedia`. Use them wherever media values meet choreography values (e.g. comparing the
  playhead with step times).
