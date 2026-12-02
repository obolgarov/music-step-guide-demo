# step-catalog/data/built-in

- `dance-steps.json`: the dance steps that ship with the app (generic beginner steps such as Step
  Touch and Grapevine). Each image is a footprint diagram in `public/built-in/step-images/`.

Bundled at build time and never changed: the user's edits are saved separately (see
[DanceStepRepository](../DanceStepRepository.ts)). Ids are readable strings (`step-touch`), used by the default
choreographies.
