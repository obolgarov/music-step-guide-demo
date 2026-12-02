# step-catalog/dance-step-editor

The editor for adding or changing a dance step, shown in a sheet.

- `DanceStepEditorSheet.svelte`: name (required), description, and image link (required: a web
  address, or the image the dance step already has, since built-in images are paths in the app), with a live preview of the image, or a message when it can't be loaded.
- `isImageLink.ts`: checks that a link is an http(s) web address.

Used by [add-dance-step](../add-dance-step/) and [edit-dance-step](../edit-dance-step/) from the
[catalog page](../catalog/).
