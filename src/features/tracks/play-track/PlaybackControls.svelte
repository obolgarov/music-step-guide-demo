<!--
  Controls for a Playback: play/pause, the time ("0:42 / 3:58") and a seek bar. The seek bar can
  show markers (small ticks), e.g. where each step starts. Disabled until the player is ready.
-->
<script lang="ts">
  import type { Seconds } from '@/domain/media';
  import { formatTime } from '@/shared/formatTime';
  import { Button } from '@/shared/ui';
  import type { Playback } from './Playback.svelte';

  let { playback, markers = [] }: { playback: Playback; markers?: readonly Seconds[] } = $props();

  const isReady = $derived(
    playback.status.kind !== 'loading' && playback.status.kind !== 'error' && !!playback.duration,
  );
  const duration = $derived(playback.duration ?? 0);

  function positionOf(time: Seconds): string {
    return `${duration > 0 ? (time / duration) * 100 : 0}%`;
  }
</script>

<div class="playback-controls">
  <Button
    variant="primary"
    disabled={!isReady}
    aria-label={playback.isPlaying ? 'Pause' : 'Play'}
    onclick={() => playback.togglePlay()}
  >
    <span aria-hidden="true">{playback.isPlaying ? '❚❚' : '▶'}</span>
  </Button>

  <span class="time">
    {formatTime(playback.currentTime)} / {isReady ? formatTime(duration) : '–:––'}
  </span>

  <div class="seek-bar">
    <input
      type="range"
      aria-label="Playback position"
      aria-valuetext={formatTime(playback.currentTime)}
      min="0"
      max={duration}
      step="0.1"
      value={playback.currentTime}
      disabled={!isReady}
      oninput={(event) => playback.seekTo(Number(event.currentTarget.value))}
    />
    {#if isReady}
      <div class="markers" aria-hidden="true">
        {#each markers as marker, index (index)}
          <span class="marker" style:left={positionOf(marker)}></span>
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  .playback-controls {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  .time {
    flex: none;
    min-width: 6.5rem;
    font-variant-numeric: tabular-nums;
    color: var(--color-text-muted);
  }

  .seek-bar {
    position: relative;
    flex: 1;
    display: flex;
    align-items: center;
    min-width: 0;
  }

  input[type='range'] {
    width: 100%;
    margin: 0;
    accent-color: var(--color-accent);
  }

  .markers {
    position: absolute;
    inset: 0 0.5rem;
    pointer-events: none;
  }

  .marker {
    position: absolute;
    bottom: 0;
    width: 2px;
    height: 0.5rem;
    margin-left: -1px;
    border-radius: 1px;
    background: var(--color-text-muted);
  }
</style>
