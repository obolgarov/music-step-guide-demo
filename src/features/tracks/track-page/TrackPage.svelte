<!--
  Placeholder: the track page is built in phases 4–6.
  It already has the final responsive layout (PLAN.md, sections 5.4 and 5.5):
  - narrow screens: player, controls and song sections pinned at the top; the step reel scrolls below
  - wide screens: player, controls and song sections on the left; the step reel on the right
-->
<script lang="ts">
  let { trackId }: { trackId: string } = $props();
</script>

<article class="track-page">
  <header class="track-header">
    <h1>Track: {trackId}</h1>
  </header>

  <div class="player-area">
    <div class="placeholder video-placeholder">Video</div>
    <div class="placeholder">Playback controls</div>
    <div class="placeholder">Song sections</div>
  </div>

  <section class="step-reel-area" aria-label="Steps">
    <div class="placeholder">Step reel</div>
  </section>
</article>

<style>
  .track-page {
    display: grid;
    grid-template-areas:
      'header'
      'player'
      'reel';
    gap: var(--space-4);
  }

  .track-header {
    grid-area: header;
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
    padding-bottom: var(--space-2);
    background: var(--color-background);
  }

  .step-reel-area {
    grid-area: reel;
  }

  @media (min-width: 900px) {
    .track-page {
      grid-template-columns: minmax(0, 3fr) minmax(320px, 2fr);
      grid-template-areas:
        'header header'
        'player reel';
      align-items: start;
    }

    .player-area {
      padding-bottom: 0;
    }

    .step-reel-area {
      /* Wide screens: the step reel scrolls on its own, beside the player. */
      position: sticky;
      top: var(--space-4);
      max-height: calc(100vh - 8rem);
      overflow-y: auto;
    }
  }

  .placeholder {
    display: grid;
    place-items: center;
    min-height: 3rem;
    padding: var(--space-4);
    border: 1px dashed var(--color-border);
    border-radius: var(--radius-medium);
    background: var(--color-surface);
    color: var(--color-text-muted);
  }

  .video-placeholder {
    aspect-ratio: 16 / 9;
  }
</style>
