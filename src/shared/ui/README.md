# shared/ui

Generic UI components used by several features. They take plain props and callbacks and know
nothing about the domain.

- `ActionMenu.svelte`: the "⋯" menu for editing actions. Takes an accessible `label` and `items`
  (`label`, `onSelect`, optional `isDestructive`). Keyboard accessible: arrow keys move between
  items, Escape or a click outside closes it. The open menu is positioned against the window, so
  no scrolling container cuts it off; it follows its button when the page scrolls and opens upward
  when there isn't room below.
- `Button.svelte`: the app's button, with `variant` normal, primary or danger. Other button
  attributes (type, disabled, onclick…) are passed on.
- `ImageWithFallback.svelte`: an image that shows a quiet placeholder with some text (e.g. the
  step's name) when it can't be loaded, instead of the browser's broken-image icon.
- `Sheet.svelte`: a modal panel for editing, on the native `<dialog>`: a centred dialog on wide
  screens, a bottom sheet on narrow ones. Escape, the × button or the backdrop ask to close it.
- `TimeInput.svelte`: a bindable time in seconds, shown and typed as "0:18.3", with ±1 s and
  ±0.1 s nudge buttons (named after the field, e.g. "Starts at: earlier by 1 second"), kept
  between `min` and `max`.
- `TextArea.svelte`: a labelled multi-line text input with a bindable `value`.
- `TextField.svelte`: a labelled text input with a bindable `value`; the label can be hidden
  visually (`isLabelHidden`) and the field marked invalid (`isInvalid`).

Import through `index.ts`: `import { Button } from '@/shared/ui'`.
