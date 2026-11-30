# choreography/step-reel

The step reel on the track page: every step placement of a track as a card, in time order, with
song section dividers, following the playback.

- `StepReel.svelte`: the reel. Takes the `choreography`, the `danceSteps`, the `playhead` (in
  choreography time) and `onJump(time)`. While following, it keeps the current card in view: in
  its own scrolling column on wide screens (card in the upper third), or centred on the page on
  narrow screens. Scrolling the reel yourself (wheel or touch) stops following and shows "Back to
  current step". Pressing a card asks to jump and starts following again. A hidden live region
  announces each new active step for screen readers. A choreography with no steps shows a short
  message.
- `StepCard.svelte`: one step placement: the dance step's image and name with the time in small
  text under it, or, for an unnamed step, the time as the title with a dashed placeholder. Styled
  as past (smaller, dimmed), active (larger, highlighted, with "Now", the description and the note)
  or upcoming; the next card adds a countdown ("0:33 · in 4s"). A broken image falls back to the
  step name. Steps have no duration, so there is no progress bar.
- `stepReelItems.ts`: builds the reel's contents for a playhead time (cards with their state, and
  dividers where song sections start) and `secondsUntil` for the countdown.

The reel is a view driven by props: it knows nothing about playback or storage. The
[track page](../../tracks/track-page/) passes the playhead (translated from media time) and seeks
when a card is pressed.
