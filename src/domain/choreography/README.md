# domain/choreography

What happens when in a track.

- `Choreography.ts`: the `Choreography` aggregate, one per track, holding its step placements and
  song sections. It is immutable (every change returns a new one) and checks its rules on every
  change: steps sorted by time; song sections sorted, named, ending after they start and not
  overlapping. It also answers playback questions: `activeStepAt(time)` (the most recently
  started step), `nextStepAfter(time)` and `songSectionAt(time)`. `toData()` / `fromData()`
  convert to and from plain data for storage.
- `StepPlacement.ts`: a point in a track where a step starts. It has only a start time, no
  duration. Without a `danceStepId` it is an unnamed step.
- `SongSection.ts`: a named part of the song (Intro, Chorus…) with a start and end time.

Stored and loaded by `ChoreographyRepository` in [infrastructure/repositories/](../../infrastructure/repositories/).
