# infrastructure/repositories

Load and save domain data. Each repository combines the built-in data (read-only) with the
user's data from a `KeyValueStore`, so features don't need to know where data comes from.

- `TrackRepository.ts`: built-in tracks followed by user tracks; add, rename and remove user
  tracks (stored under `userTracks`).
- `DanceStepRepository.ts`: built-in dance steps followed by user dance steps; add, update and
  remove user dance steps (stored under `userDanceSteps`).
- `ChoreographyRepository.ts`: the choreography for a track: the saved one, else the default for
  a built-in track, else an empty one. Saving a built-in track's choreography creates an override;
  `resetToDefault()` deletes it (stored under `choreography.<trackId>`).
- `parseData.ts`: checks unknown data (from storage or built-in files) and turns it into domain
  data. Broken items in stored lists are skipped and logged instead of failing everything.

Built-in items can't be changed: the update and remove methods only accept user items.
Created in [app/dependencies.ts](../../app/dependencies.ts) and used by feature slices.
