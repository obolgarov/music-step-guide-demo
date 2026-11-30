# choreography/step-reel

The step reel on the track page: every step placement of a track as a card, in time order, with
song section dividers, following the playback.

- `StepReel.svelte`: the reel. Takes the `choreography`, the `danceSteps`, the `playhead` (in
  choreography time) and `onJump(time)`. While following, it keeps the current card in view: in
  its own scrolling column on wide screens (card in the upper third), or centred on the page on
  narrow screens. Scrolling the reel yourself (wheel or touch) stops following and shows "Back to
  current step". Pressing a card asks to jump and starts following again. When `actions` are
  given (see [steps-panel](../steps-panel/)), the header offers "+ Add step at <playhead>" (the header stays in view while scrolling: at the
  top of the reel's column, or under whatever the page pins above it, `--pinned-height`) and each
  card gets a "⋯" menu with the step's actions. A hidden live region
  announces each new active step for screen readers. A choreography with no steps shows a short
  message.
- `StepCard.svelte`: one step placement (pressing it jumps; its optional "⋯" menu sits beside it): the dance step's image and name with the time in small
  text under it, or, for an unnamed step, the time as the title with a dashed placeholder. Styled
  as past (smaller, dimmed), active (larger and highlighted, with the description and the note)
  or upcoming; the next card adds a countdown ("0:33 · in 4s"). A broken image falls back to the
  step name. Steps have no duration, so there is no progress bar.
- `stepReelItems.ts`: builds the reel's contents for a playhead time (cards with their state, and
  dividers where song sections start) and `secondsUntil` for the countdown.

The reel is a view driven by props: it knows nothing about playback or storage.
[steps-panel](../steps-panel/) gives it the choreography and its actions; the
[track page](../../tracks/track-page/) passes the playhead (translated from media time) and seeks
when a card is pressed.
