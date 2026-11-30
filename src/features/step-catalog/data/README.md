# step-catalog/data

Saving and loading dance steps.

- `DanceStepRepository.ts`: built-in dance steps followed by user dance steps; add, update and
  remove user dance steps (stored under `userDanceSteps`). Built-in dance steps can't be changed.
- `parseDanceStep.ts`: checks unknown data (stored or built-in) and turns it into a `DanceStep`.
- `loadBuiltInDanceSteps.ts`: loads and checks [built-in/dance-steps.json](built-in/).
