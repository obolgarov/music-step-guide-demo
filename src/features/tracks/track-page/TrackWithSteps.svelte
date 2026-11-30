<!--
  A loaded track: its player and playback controls, and its steps (the step reel following the
  playback, with editing). The header's "⋯" menu can reset a built-in track's changed steps.
  Narrow screens: player and controls pinned at the top, the step reel below.
  Wide screens (900px and up): player and controls on the left, the step reel on the right.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { stepTimeFromMedia, stepTimeToMedia, type DanceStep } from '@/domain/choreography';
  import type { Track } from '@/domain/media';
  import {
    ResetChoreographyConfirmation,
    SongSectionsBar,
    StepsPanel,
    type TrackChoreography,
  } from '@/features/choreography';
  import { linkTo, trackListPath } from '@/shared/paths';
  import { ActionMenu, type ActionMenuItem } from '@/shared/ui';
  import { tracksDependencies } from '../dependencies';
  import { Playback } from '../play-track/Playback.svelte';
  import PlaybackControls from '../play-track/PlaybackControls.svelte';
  import PlayerHost from '../play-track/PlayerHost.svelte';

  let {
    track,
    trackChoreography,
    danceSteps,
  }: { track: Track; trackChoreography: TrackChoreography; danceSteps: DanceStep[] } = $props();

  const { playerRegistry } = tracksDependencies.use();
  // One playback for the life of this view (the track doesn't change while it's shown).
  const playback = untrack(
    () => new Playback(playerRegistry.createPlayer(track.source), track.source),
  );

  // The playhead is media time; the steps work in choreography time.
  const playhead = $derived(stepTimeFromMedia(playback.currentTime));
  const maxStepTime = $derived(
    playback.duration === undefined ? undefined : stepTimeFromMedia(playback.duration),
  );
  const stepMarkers = $derived(
    trackChoreography.choreography.steps.map((step) => stepTimeToMedia(step.at)),
  );

  // Narrow screens pin the player area at the top; the step reel's header sticks just below it.
  let playerAreaHeight = $state(0);

  let isConfirmingReset = $state(false);
  const trackMenuItems: ActionMenuItem[] = $derived(
    trackChoreography.hasDefault && trackChoreography.hasOverride
      ? [{ label: 'Reset to default', onSelect: () => (isConfirmingReset = true) }]
      : [],
  );

  async function resetToDefault() {
    await trackChoreography.resetToDefault();
    isConfirmingReset = false;
  }
</script>

<article class="track-with-steps" style:--pinned-height={`${playerAreaHeight}px`}>
  <header class="track-header">
    <a class="back-link" href={linkTo(trackListPath)}>← Your tracks</a>
    <div class="title-row">
      <h1>{track.title}</h1>
      {#if trackMenuItems.length > 0}
        <ActionMenu label={`Actions for ${track.title}`} items={trackMenuItems} />
      {/if}
    </div>
    {#if isConfirmingReset}
      <ResetChoreographyConfirmation
        onConfirm={resetToDefault}
        onCancel={() => (isConfirmingReset = false)}
      />
    {/if}
  </header>

  <div class="player-area" bind:clientHeight={playerAreaHeight}>
    <PlayerHost {playback} />
    <PlaybackControls {playback} markers={stepMarkers} />
    <SongSectionsBar
      {trackChoreography}
      {playhead}
      maxTime={maxStepTime}
      onJump={(time) => playback.seekTo(stepTimeToMedia(time))}
    />
  </div>

  <div class="step-reel-area">
    <StepsPanel
      {trackChoreography}
      {danceSteps}
      {playhead}
      maxTime={maxStepTime}
      onJump={(time) => playback.seekTo(stepTimeToMedia(time))}
    />
  </div>
</article>

<style>
  .track-with-steps {
    display: grid;
    /* One column no wider than the screen, so wide content (the song section chips) scrolls
       inside itself instead of widening the page. */
    grid-template-columns: minmax(0, 1fr);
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

  .title-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-2);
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
    /* Above the step reel's sticky header, so menus opened here (song sections) show on top. */
    z-index: 2;
    padding: var(--space-2) 0;
    background: var(--color-background);
  }

  .step-reel-area {
    grid-area: reel;
    min-width: 0;
  }

  /*
   * The steps are the important part, so the video stays small: on narrow screens at most 20% of
   * the screen's height (narrower and centred, still 16:9), leaving room for the step list.
   */
  .player-area :global(.player-host) {
    width: min(100%, calc(20dvh * 16 / 9));
    margin-inline: auto;
  }

  /*
   * Wide screens: the page exactly fills the window under the app header, so the page itself
   * never scrolls; the step reel scrolls on its own, beside the player.
   */
  @media (min-width: 900px) {
    .track-with-steps {
      height: calc(100dvh - var(--app-header-height) - 2 * var(--space-4));
      /* The step list gets the wider column; the video column is the narrower one. */
      grid-template-columns: minmax(280px, 2fr) minmax(0, 3fr);
      grid-template-rows: auto minmax(0, 1fr);
      grid-template-areas:
        'header header'
        'player reel';
    }

    .player-area {
      position: static;
      align-self: start;
      padding: 0;
    }

    .player-area :global(.player-host) {
      width: 100%;
    }

    .step-reel-area {
      /* The reel scrolls in its own column here, so nothing is pinned above its header. */
      --pinned-height: 0px;
      overflow-y: auto;
      padding-right: var(--space-2);
    }
  }
</style>
