# shared/ui

Generic UI components used by several features. They take plain props and callbacks and know
nothing about the domain.

- `ActionMenu.svelte`: the "⋯" menu for editing actions. Takes an accessible `label` and `items`
  (`label`, `onSelect`, optional `isDestructive`). Keyboard accessible: arrow keys move between
  items, Escape or a click outside closes it.
- `Button.svelte`: the app's button, with `variant` normal, primary or danger. Other button
  attributes (type, disabled, onclick…) are passed on.
- `TextField.svelte`: a labelled text input with a bindable `value`; the label can be hidden
  visually (`isLabelHidden`) and the field marked invalid (`isInvalid`).

Import through `index.ts`: `import { Button } from '@/shared/ui'`.
