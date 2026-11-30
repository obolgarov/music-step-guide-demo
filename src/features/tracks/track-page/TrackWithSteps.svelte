<!--
  A loaded track: its player and playback controls, and the step reel following the playback.
  Narrow screens: player and controls pinned at the top, the step reel below.
  Wide screens (900px and up): player and controls on the left, the step reel on the right.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import {
    stepTimeFromMedia,
    stepTimeToMedia,
    type Choreography,
    type DanceStep,
  } from '@/domain/choreography';
  import type { Track } from '@/domain/media';
  import { StepReel } from '@/features/choreography';
  import { linkTo, trackListPath } from '@/shared/paths';
  import { tracksDependencies } from '../dependencies';
  import { Playback } from '../play-track/Playback.svelte';
  import PlaybackControls from '../play-track/PlaybackControls.svelte';
  import PlayerHost from '../play-track/PlayerHost.svelte';

  let {
    track,
    choreography,
    danceSteps,
  }: { track: Track; choreography: Choreography; danceSteps: DanceStep[] } = $props();

  const { playerRegistry } = tracksDependencies.use();
  // One playback for the life of this view (the track doesn't change while it's shown).
  const playback = untrack(
    () => new Playback(playerRegistry.createPlayer(track.source), track.source),
  );

  // The playhead is media time; the step reel works in choreography time.
  const playhead = $derived(stepTimeFromMedia(playback.currentTime));
  const stepMarkers = $derived(choreography.steps.map((step) => stepTimeToMedia(step.at)));
</script>

<article class="track-with-steps">
  <header class="track-header">
    <a class="back-link" href={linkTo(trackListPath)}>← Your tracks</a>
    <h1>{track.title}</h1>
  </header>

  <div class="player-area">
    <PlayerHost {playback} />
    <PlaybackControls {playback} markers={stepMarkers} />
  </div>

  <div class="step-reel-area">
    <StepReel
      {choreography}
      {danceSteps}
      {playhead}
      onJump={(time) => playback.seekTo(stepTimeToMedia(time))}
    />
  </div>
</article>

<style>
  .track-with-steps {
    display: grid;
    grid-template-areas:
      'header'
      'player'
      'reel';
    gap: var(--space-4);
  }

  .track-header {
    grid-area: header;
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .back-link {
    font-size: var(--font-size-small);
  }

  h1 {
    font-size: var(--font-size-heading);
    overflow-wrap: anywhere;
  }

  .player-area {
    grid-area: player;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    /* Narrow screens: keep the player in view while the step reel scrolls underneath. */
    position: sticky;
    top: 0;
    z-index: 1;
    padding: var(--space-2) 0;
    background: var(--color-background);
  }

  .step-reel-area {
    grid-area: reel;
    min-width: 0;
  }

  /* Short screens (e.g. a phone in landscape): a smaller video keeps the active card visible. */
  @media (max-width: 899px) and (max-height: 600px) {
    .player-area :global(.player-host) {
      max-height: 40vh;
      margin: 0 auto;
      aspect-ratio: 16 / 9;
    }
  }

  @media (min-width: 900px) {
    .track-with-steps {
      grid-template-columns: minmax(0, 3fr) minmax(320px, 2fr);
      grid-template-areas:
        'header header'
        'player reel';
      align-items: start;
    }

    .player-area {
      top: var(--space-4);
      padding: 0;
    }

    .step-reel-area {
      /* Wide screens: the step reel scrolls on its own, beside the player. */
      position: sticky;
      top: var(--space-4);
      max-height: calc(100vh - 8rem);
      overflow-y: auto;
      padding-right: var(--space-2);
    }
  }
</style>
