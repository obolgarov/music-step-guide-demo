# shared/ui

Generic UI components used by several features. They know nothing about the domain (no tracks,
steps or choreographies): they take plain props and callbacks. ESLint keeps them free of domain,
feature, infrastructure and app imports.

- `ActionMenu.svelte`: the "⋯" menu for editing actions (rename, delete, …). Takes an accessible
  `label` and a list of `items` (`label`, `onSelect`, optional `isDestructive`). Keyboard
  accessible: arrow keys move between items, Escape or a click outside closes it.

Import through `index.ts`: `import { ActionMenu } from '@/shared/ui'`.
