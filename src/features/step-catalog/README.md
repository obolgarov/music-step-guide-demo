# Step catalog

The collection of all dance steps (name, image, description): the built-in ones and the user's
own. Users browse and search it, add their own steps, and edit or delete them. Built-in dance
steps are read-only.

## Use cases

- [catalog/](catalog/): what the user sees: the catalog page and its cards.
- [add-dance-step/](add-dance-step/), [edit-dance-step/](edit-dance-step/): adding and changing
  the user's own dance steps.
- [delete-dance-step/](delete-dance-step/): deleting one, keeping its placements in tracks as
  unnamed steps.
- [dance-step-editor/](dance-step-editor/): the sheet for adding or editing a dance step.
- [data/](data/): `DanceStepRepository` and the built-in dance steps.

## How it fits

- Depends on: [domain/choreography](../../domain/choreography/) (`DanceStep`, and the rules for
  unnaming its placements), [choreography](../choreography/) (`ChoreographyRepository`), and the
  track list through a narrow `TrackLister` (any object that can list tracks; the app passes the
  track repository). It doesn't import the [tracks](../tracks/) feature, which already uses this
  one.
- Used by: the route table (`#/catalog`), the composition root, and [tracks](../tracks/) (the
  track page shows each step's dance step and offers them in the step picker).

## Public API

- `CatalogPage`: the view the route table uses as the `#/catalog` page.
- `DanceStepRepository`, `NewUserDanceStep`, `loadBuiltInDanceSteps`: data access.
- `stepCatalogDependencies`, `StepCatalogDependencies`, `TrackLister`: what this feature needs
  (`danceStepRepository`, `choreographyRepository`, `trackLister`).
