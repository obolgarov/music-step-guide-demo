# step-catalog/catalog

The catalog page at `#/catalog`: what the user sees of the step catalog.

- `CatalogPage.svelte`: "+ Add dance step", a search field (matching names and descriptions) and
  one list of all dance steps, built-in ones first, without telling them apart. Opens the dance
  step editor and the delete confirmation.
- `DanceStepCard.svelte`: one dance step: its image (or a fallback with its name when the image
  can't be loaded), name and description. A "⋯" menu with Edit, and Delete for added steps
  (built-in steps can't be deleted).
- `StepCatalog.svelte.ts`: the catalog as reactive state: the dance steps, the search, and the
  add, edit and delete use cases.
