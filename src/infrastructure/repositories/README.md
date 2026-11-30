# infrastructure/repositories

Load and save domain data. Each repository combines the built-in data (read-only) with the
user's data from a `KeyValueStore`, so features don't need to know where data comes from.

- `TrackRepository.ts`: the user's track list. Built-in tracks are in it from the start, as if
  added first, and can be renamed (new titles stored under `builtInTrackTitles`) but not deleted.
  Added tracks can be renamed and deleted (stored under `userTracks`).
- `DanceStepRepository.ts`: built-in dance steps followed by user dance steps; add, update and
  remove user dance steps (stored under `userDanceSteps`).
- `ChoreographyRepository.ts`: the choreography for a track: the saved one, else the default for
  a built-in track, else an empty one. Saving a built-in track's choreography creates an override;
  `resetToDefault()` deletes it; `deleteChoreography()` removes a track's saved choreography (stored
  under `choreography.<trackId>`).
- `parseData.ts`: checks unknown data (from storage or built-in files) and turns it into domain
  data. Broken items in stored lists are skipped and logged instead of failing everything.

Built-in dance steps can't be changed: their update and remove methods only accept user items.
Created in [app/dependencies.ts](../../app/dependencies.ts) and used by feature slices.
