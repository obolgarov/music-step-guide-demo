# step-catalog/data/built-in

- `dance-steps.json`: the dance steps that ship with the app: Argentine tango moves and steps, in
  this order: walking and basics (Caminata, Salida, …), turns and pivots (ochos, Giro, Molinete,
  …), leg actions and ornaments (Boleo, Gancho, Barrida, …), stops and passes (Parada, Pasada, …)
  and other figures (Colgada, Volcada, …). The catalog lists them in the same order. Each image is a footprint diagram in
  `public/built-in/step-images/` (left foot purple, right foot orange, the partner's foot grey;
  faded feet are where the move starts, numbers give the order, dashed outlines are touches
  without weight).

Bundled at build time and never changed: the user's edits are saved separately (see
[DanceStepRepository](../DanceStepRepository.ts)). Ids are readable strings (`caminata`), used by
the default choreographies.
