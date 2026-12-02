# step-catalog/delete-dance-step

Deleting one of the user's dance steps without losing any timing work.

- `deleteDanceStep.ts`: `findDanceStepUsage` lists the tracks whose choreographies use a dance
  step (and how many times); `deleteDanceStep` makes those placements unnamed steps in every
  choreography, then removes the dance step. Built-in dance steps can't be deleted.
- `DeleteDanceStepConfirmation.svelte`: "Delete “…”?" in a sheet: says it isn't used, or lists the
  tracks that use it and explains those steps stay as unnamed steps.

Started from a card's "Delete" on the [catalog page](../catalog/). The track list comes from the
`trackLister` dependency (see `../dependencies.ts`).
