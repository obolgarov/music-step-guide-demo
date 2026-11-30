# choreography/step-editor

The editor for adding or changing one step placement, shown in a sheet (a dialog on wide screens,
a bottom sheet on narrow ones).

- `StepEditorSheet.svelte`: the form: the dance step (or none), the start time ("Starts at", with
  ±0.1 s / ±1 s nudges and "Use current time"), and an optional note. Titled "Add step" or "Edit
  step"; Save/Add step and Cancel (also Escape or the × button).
- `StepPicker.svelte`: chooses the dance step: a search field and the catalog's steps with their
  images, plus "No step (unnamed)".

Opened by [steps-panel](../steps-panel/) for [add-step](../add-step/) and
[edit-step](../edit-step/).
