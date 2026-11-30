<!-- The start page: the user's tracks (built-in tracks included) and a form to add a YouTube link. -->
<script lang="ts">
  import { useDependencies } from '@/app/dependencies';
  import AddTrackForm from './AddTrackForm.svelte';
  import TrackCard from './TrackCard.svelte';
  import { TrackLibrary } from './TrackLibrary.svelte';

  const { trackRepository, choreographyRepository, playerRegistry } = useDependencies();
  const library = new TrackLibrary(trackRepository, choreographyRepository);
  void library.load();
</script>

<div class="track-library">
  <header>
    <h1>Tracks</h1>
    <p class="intro">Pick a track to practise, or add your own YouTube link.</p>
  </header>

  <section class="panel" aria-labelledby="add-track-heading">
    <h2 id="add-track-heading">Add a YouTube link</h2>
    <AddTrackForm {playerRegistry} onAdd={(newTrack) => library.addTrack(newTrack)} />
  </section>

  {#if library.isLoaded}
    <section aria-labelledby="your-tracks-heading">
      <h2 id="your-tracks-heading">Your tracks</h2>
      <ul class="track-grid">
        {#each library.tracks as track (track.id)}
          <li>
            <TrackCard
              {track}
              onRename={(title) => library.renameTrack(track.id, title)}
              onDelete={track.origin === 'user' ? () => library.deleteTrack(track.id) : undefined}
            />
          </li>
        {/each}
      </ul>
    </section>
  {/if}
</div>

<style>
  .track-library {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  .intro {
    margin: var(--space-1) 0 0;
    color: var(--color-text-muted);
  }

  h2 {
    margin-bottom: var(--space-3);
    font-size: var(--font-size-title);
  }

  .panel {
    max-width: 40rem;
    padding: var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-medium);
    background: var(--color-surface);
  }

  .track-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr));
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
</style>
