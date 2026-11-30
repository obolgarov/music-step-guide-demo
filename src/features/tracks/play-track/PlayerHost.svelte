<!--
  Shows a track's player (e.g. the YouTube video) at a 16:9 size, with a loading message until
  it's ready and an error message if it can't play. The player is removed when this is removed.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import type { Playback } from './Playback.svelte';

  let { playback }: { playback: Playback } = $props();

  let playerContainer: HTMLDivElement;

  onMount(() => {
    void playback.mount(playerContainer);
    return () => playback.destroy();
  });
</script>

<div class="player-host">
  <div class="player" bind:this={playerContainer}></div>

  {#if playback.status.kind === 'loading'}
    <p class="overlay">Loading the player…</p>
  {:else if playback.status.kind === 'error'}
    <p class="overlay error" role="alert">{playback.status.message}</p>
  {/if}
</div>

<style>
  .player-host {
    position: relative;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    border-radius: var(--radius-medium);
    background: var(--color-surface-muted);
  }

  .player,
  .player :global(iframe) {
    width: 100%;
    height: 100%;
    border: 0;
  }

  .overlay {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: var(--space-4);
    text-align: center;
    color: var(--color-text-muted);
    background: var(--color-surface-muted);
  }

  .overlay.error {
    color: var(--color-text);
  }
</style>
