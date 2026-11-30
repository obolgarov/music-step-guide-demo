# app/styles

Global styles, imported once by `main.ts`.

- `tokens.css`: design tokens. The only place colours (with a dark theme), spacing, type sizes,
  radii and layout sizes (including `--app-header-height`, which the track page uses to fill the
  window) are defined, as CSS custom properties. Also documents the breakpoint
  (the two-column layout starts at 900px).
- `global.css`: a small reset, base element styles, focus outlines, reduced-motion handling, and
  the `.visually-hidden` utility (hidden on screen, still read by screen readers).

Views use the tokens (`var(--space-4)`) and keep their own styles scoped inside their `.svelte`
file. Common controls come from [shared/ui/](../../shared/ui/).
