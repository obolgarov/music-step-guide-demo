# step-catalog/dance-step-editor

The editor for adding or changing one of the user's dance steps, shown in a sheet.

- `DanceStepEditorSheet.svelte`: name (required), description, and image link (required, a web
  address), with a live preview of the image, or a message when it can't be loaded.
- `isImageLink.ts`: checks that a link is an http(s) web address.

Used by [add-dance-step](../add-dance-step/) and [edit-dance-step](../edit-dance-step/) from the
[catalog page](../catalog/).
