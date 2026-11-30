<!--
  TEMPORARY manual test page for Phase 2 (playback). Not covered by automated tests.
  Remove it once the track page plays tracks (Phase 4).
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import {
    stepTimeFromMedia,
    stepTimeToMedia,
    trackIdFromMedia,
    type Choreography,
    type DanceStep,
    type StepPlacement,
  } from '@/domain/choreography';
  import type { Seconds, Track, TrackId, TrackSource } from '@/domain/media';
  import { stepCatalogDependencies } from '@/features/step-catalog';
  import { formatTime } from '@/shared/formatTime';
  import { tracksDependencies } from '../dependencies';
  import { Playback } from '../play-track/Playback.svelte';
  import PlayerHost from '../play-track/PlayerHost.svelte';

  const { trackRepository, choreographyRepository, playerRegistry } = tracksDependencies.use();
  const { danceStepRepository } = stepCatalogDependencies.use();

  let tracks: Track[] = $state([]);
  let danceStepNames = $state(new Map<string, string>());
  void trackRepository.listTracks().then((loaded) => (tracks = loaded));
  void danceStepRepository.listDanceSteps().then((loaded: DanceStep[]) => {
    danceStepNames = new Map(loaded.map((danceStep) => [danceStep.id, danceStep.name]));
  });

  // --- Link recognition ---
  let link = $state('');
  const recognisedSource = $derived(link.trim() ? playerRegistry.parseLink(link) : undefined);

  // --- The loaded track ---
  let loadedTitle = $state('');
  let playback: Playback | undefined = $state();
  let choreography: Choreography | undefined = $state();
  let eventLog: string[] = $state([]);

  async function load(title: string, source: TrackSource, trackId?: TrackId) {
    loadedTitle = title;
    eventLog = [];
    playback = new Playback(playerRegistry.createPlayer(source), source);
    choreography = trackId
      ? await choreographyRepository.getChoreography(trackIdFromMedia(trackId))
      : undefined;
  }

  // Log every status change of the current playback.
  $effect(() => {
    if (!playback) return;
    const status = playback.status;
    const time = untrack(() => playback?.currentTime ?? 0);
    const message = status.kind === 'error' ? `: ${status.message}` : '';
    untrack(() => {
      eventLog = [`${formatTime(time, 'tenths')}  ${status.kind}${message}`, ...eventLog].slice(
        0,
        30,
      );
    });
  });

  // --- Following the choreography (the playhead is media time; steps use choreography time) ---
  const stepTime = $derived(playback ? stepTimeFromMedia(playback.currentTime) : 0);
  const activeStep = $derived(choreography?.activeStepAt(stepTime));
  const nextStep = $derived(choreography?.nextStepAfter(stepTime));
  const currentSongSection = $derived(choreography?.songSectionAt(stepTime));

  function stepLabel(step: StepPlacement): string {
    const name = step.danceStepId
      ? (danceStepNames.get(step.danceStepId) ?? step.danceStepId)
      : '(unnamed step)';
    return step.note ? `${name} — ${step.note}` : name;
  }

  // --- Seeking ---
  let jumpToSeconds = $state(30);

  function seekBy(offset: number) {
    if (!playback) return;
    const target = Math.max(0, playback.currentTime + offset);
    playback.seekTo(Math.min(target, playback.duration ?? target));
  }

  function seekTo(time: Seconds) {
    playback?.seekTo(Math.max(0, time));
  }
</script>

<section class="test-page">
  <header>
    <h1>Playback test</h1>
    <p class="muted">
      Temporary page for trying out Phase 2 by hand. It will be removed once the track page plays
      tracks.
    </p>
  </header>

  <div class="columns">
    <div class="column">
      <fieldset>
        <legend>1. Recognise a link</legend>
        <label>
          Paste a link
          <input
            type="text"
            bind:value={link}
            placeholder="https://www.youtube.com/watch?v=…"
            autocomplete="off"
          />
        </label>
        {#if link.trim() === ''}
          <p class="muted">Try youtube.com/watch, youtu.be, /shorts/ or /embed/ links.</p>
        {:else if recognisedSource}
          <p>
            Recognised: <code>{JSON.stringify(recognisedSource)}</code>
            <button onclick={() => load(link.trim(), recognisedSource)}>Load this link</button>
          </p>
        {:else}
          <p class="warning">Not a recognised link.</p>
        {/if}
      </fieldset>

      <fieldset>
        <legend>2. Or load a track from the library</legend>
        <ul class="track-list">
          {#each tracks as track (track.id)}
            <li>
              <button onclick={() => load(track.title, track.source, track.id)}>
                {track.title}
              </button>
              <span class="muted">({track.origin})</span>
            </li>
          {/each}
        </ul>
      </fieldset>
    </div>

    <div class="column">
      {#if playback}
        <h2>{loadedTitle}</h2>
        {#key playback}
          <PlayerHost {playback} />
        {/key}

        <fieldset>
          <legend>3. Control playback</legend>
          <div class="button-row">
            <button onclick={() => playback?.togglePlay()}>
              {playback.isPlaying ? 'Pause' : 'Play'}
            </button>
            <button onclick={() => seekBy(-5)}>−5 s</button>
            <button onclick={() => seekBy(5)}>+5 s</button>
            <button onclick={() => seekTo(0)}>To start</button>
          </div>
          <div class="button-row">
            <label class="inline">
              Jump to (seconds)
              <input type="number" min="0" step="0.1" bind:value={jumpToSeconds} />
            </label>
            <button onclick={() => seekTo(jumpToSeconds)}>Jump</button>
          </div>

          <dl class="readout">
            <dt>Status</dt>
            <dd>
              {playback.status.kind}{playback.status.kind === 'error'
                ? `: ${playback.status.message}`
                : ''}
            </dd>
            <dt>Playhead</dt>
            <dd>
              {formatTime(playback.currentTime, 'tenths')} ({playback.currentTime.toFixed(2)} s)
            </dd>
            <dt>Duration</dt>
            <dd>{playback.duration === undefined ? 'unknown' : formatTime(playback.duration)}</dd>
          </dl>
        </fieldset>

        {#if choreography}
          <fieldset>
            <legend>4. Follow the default choreography</legend>
            <dl class="readout">
              <dt>Song section</dt>
              <dd>{currentSongSection?.name ?? '—'}</dd>
              <dt>Active step</dt>
              <dd class="active-step">{activeStep ? stepLabel(activeStep) : '—'}</dd>
              <dt>Next step</dt>
              <dd>
                {#if nextStep}
                  {stepLabel(nextStep)} in {(nextStep.at - stepTime).toFixed(1)} s
                {:else}
                  —
                {/if}
              </dd>
            </dl>

            <h3>Jump to a song section</h3>
            <div class="button-row">
              {#each choreography.songSections as songSection (songSection.id)}
                <button
                  class:current={songSection.id === currentSongSection?.id}
                  onclick={() => seekTo(stepTimeToMedia(songSection.start))}
                >
                  {songSection.name} ({formatTime(songSection.start)})
                </button>
              {/each}
            </div>

            <h3>Jump to a step</h3>
            <ol class="step-list">
              {#each choreography.steps as step (step.id)}
                <li class:current={step.id === activeStep?.id}>
                  <button onclick={() => seekTo(stepTimeToMedia(step.at))}>
                    {formatTime(step.at, 'tenths')}
                  </button>
                  {stepLabel(step)}
                </li>
              {/each}
            </ol>
          </fieldset>
        {:else}
          <p class="muted">Pasted links have no choreography; load a library track to see steps.</p>
        {/if}

        <fieldset>
          <legend>Status log (newest first)</legend>
          <pre class="log">{eventLog.join('\n') || '—'}</pre>
        </fieldset>
      {:else}
        <p class="muted">Load a link or a track to show its player here.</p>
      {/if}
    </div>
  </div>
</section>

<style>
  .test-page {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .columns {
    display: grid;
    gap: var(--space-4);
  }

  @media (min-width: 900px) {
    .columns {
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      align-items: start;
    }
  }

  .column {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    min-width: 0;
  }

  fieldset {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    margin: 0;
    padding: var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-medium);
    background: var(--color-surface);
  }

  legend {
    padding: 0 var(--space-2);
    font-weight: var(--font-weight-bold);
  }

  label {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  label.inline {
    flex-direction: row;
    align-items: center;
    gap: var(--space-2);
  }

  input {
    min-height: var(--touch-target-size);
    padding: 0 var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-small);
    background: var(--color-background);
    color: var(--color-text);
    font: inherit;
  }

  input[type='number'] {
    width: 7rem;
  }

  button {
    min-height: var(--touch-target-size);
    padding: 0 var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-small);
    background: var(--color-surface-muted);
    color: var(--color-text);
    font: inherit;
    cursor: pointer;
  }

  button.current,
  li.current button {
    background: var(--color-accent);
    color: var(--color-accent-text);
  }

  .button-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  h2 {
    font-size: var(--font-size-title);
  }

  h3 {
    margin: var(--space-2) 0 0;
    font-size: var(--font-size-body);
  }

  .track-list,
  .step-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .step-list li {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .step-list li.current {
    font-weight: var(--font-weight-bold);
  }

  .readout {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: var(--space-1) var(--space-4);
    margin: 0;
  }

  .readout dt {
    color: var(--color-text-muted);
  }

  .readout dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }

  .active-step {
    font-weight: var(--font-weight-bold);
  }

  .log {
    margin: 0;
    max-height: 12rem;
    overflow: auto;
    font-size: var(--font-size-small);
  }

  code {
    word-break: break-all;
  }

  .muted {
    margin: 0;
    color: var(--color-text-muted);
  }

  .warning {
    margin: 0;
    color: var(--color-text);
    font-weight: var(--font-weight-bold);
  }
</style>
