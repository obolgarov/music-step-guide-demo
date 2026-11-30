# choreography/add-step

Placing a new step in a track.

- `addStep.ts`: the use case: adds the step placement and saves the choreography. Also
  `timeForStepAfter`, where "Add step after" starts a new step: halfway to the next step, or 2
  seconds later after the last one.

Started from the reel's "+ Add step at <playhead>" button or a card's "Add step after", both of
which open the [step editor](../step-editor/) first ([steps-panel](../steps-panel/)).
