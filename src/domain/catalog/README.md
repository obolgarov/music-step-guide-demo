# domain/catalog

Which dance steps exist.

- `DanceStep.ts`: `DanceStep` (a move with a name, an image and a description, not tied to any
  track) and `ImageSource` (where a dance step's image comes from: a URL for now). `ImageSource`
  belongs to the step catalog only.

Stored and loaded by `DanceStepRepository` in [infrastructure/repositories/](../../infrastructure/repositories/).
