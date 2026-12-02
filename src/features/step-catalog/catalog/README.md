# step-catalog/catalog

The catalog page at `#/catalog`: what the user sees of the step catalog.

- `CatalogPage.svelte`: a search field (matching names and descriptions), "Your steps" with
  "+ Add dance step" (or a message when there are none), and "Built-in steps". Opens the dance step
  editor and the delete confirmation.
- `DanceStepCard.svelte`: one dance step: its image (or a fallback with its name when the image
  can't be loaded), name and description. The user's own steps have a "⋯" menu with Edit and
  Delete; built-in steps are read-only.
- `StepCatalog.svelte.ts`: the catalog as reactive state: the dance steps, the search, and the
  add, edit and delete use cases.
