# Step catalog

The collection of all dance steps (name, image, description), built-in and user-added. For now
this feature loads and saves dance steps and has a placeholder page; browsing and managing them
come in phase 7.

## Use cases

- [catalog/](catalog/): the catalog page (a placeholder for now).
- [data/](data/): `DanceStepRepository` and the built-in dance steps.

## How it fits

- Depends on: [domain/choreography](../../domain/choreography/) (`DanceStep`) and
  [infrastructure/storage](../../infrastructure/storage/).
- Used by: the route table (`#/catalog`), the composition root, and [tracks](../tracks/) (dance
  step names on the temporary test page).

## Public API

- `CatalogPage`: the view the route table uses as the `#/catalog` page.
- `DanceStepRepository`, `NewUserDanceStep`, `loadBuiltInDanceSteps`: data access.
- `stepCatalogDependencies`, `StepCatalogDependencies`: what this feature needs
  (`danceStepRepository`).
