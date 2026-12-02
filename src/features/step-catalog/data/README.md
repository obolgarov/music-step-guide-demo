# step-catalog/data

Saving and loading dance steps.

- `DanceStepRepository.ts`: built-in dance steps followed by added ones; add, update and delete
  dance steps. Added dance steps are stored under `userDanceSteps`; edited copies of built-in ones
  under `builtInDanceStepChanges` (the built-in files never change). Built-in dance steps can't be
  deleted.
- `parseDanceStep.ts`: checks unknown data (stored or built-in) and turns it into a `DanceStep`.
- `loadBuiltInDanceSteps.ts`: loads and checks [built-in/dance-steps.json](built-in/).
