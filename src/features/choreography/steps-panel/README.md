# choreography/steps-panel

What the track page shows for a track's steps: the step reel with its editing actions, and the
step editor they open.

- `StepsPanel.svelte`: takes the `trackChoreography`, the `danceSteps`, the `playhead` (in
  choreography time), the track's length (`maxTime`) and `onJump(time)`. It gives the
  [step reel](../step-reel/) its actions ("+ Add step at <playhead>", and each card's menu: Jump
  here, Edit this step, Move to current time, Add step after, Delete), opens the
  [step editor](../step-editor/) for adding and editing, and shows a message if one of its changes
  couldn't be made.

Used by the [track page](../../tracks/track-page/).
