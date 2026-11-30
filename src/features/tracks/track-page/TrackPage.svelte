<!-- The page for one track (#/track/<trackId>): loads it, then shows TrackWithSteps. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { linkTo, trackListPath } from '@/shared/paths';
  import { tracksDependencies } from '../dependencies';
  import { loadTrackPage } from './loadTrackPage';
  import TrackWithSteps from './TrackWithSteps.svelte';

  let { trackId }: { trackId: string } = $props();

  // App gives every path a fresh page, so the track id never changes for this page.
  const pageData = loadTrackPage(
    tracksDependencies.use(),
    untrack(() => trackId),
  );
</script>

{#await pageData}
  <p class="muted">Loading the track…</p>
{:then data}
  {#if data.kind === 'found'}
    <TrackWithSteps
      track={data.track}
      trackChoreography={data.trackChoreography}
      danceSteps={data.danceSteps}
    />
  {:else}
    <section>
      <h1>Track not found</h1>
      <p>It may have been deleted. <a href={linkTo(trackListPath)}>Back to your tracks</a></p>
    </section>
  {/if}
{:catch}
  <section>
    <h1>The track couldn't be loaded</h1>
    <p><a href={linkTo(trackListPath)}>Back to your tracks</a></p>
  </section>
{/await}

<style>
  .muted {
    color: var(--color-text-muted);
  }
</style>
