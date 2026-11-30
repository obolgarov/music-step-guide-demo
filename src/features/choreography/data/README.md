# choreography/data

Saving and loading the choreography of each track.

- `ChoreographyRepository.ts`: the choreography for a track: the saved one, else the default for
  a built-in track, else an empty one. Saving a built-in track's choreography creates an override;
  `resetToDefault()` deletes it; `deleteChoreography()` removes a track's saved choreography
  (stored under `choreography.<trackId>`).
- `parseChoreographyData.ts`: checks unknown data (stored or built-in) and turns it into
  choreography data.
- `loadDefaultChoreographies.ts`: loads and checks the files in [built-in/](built-in/).
