<!--
  Adds a track from a pasted link: recognises the link, checks the video and fills in its title
  (which the user can change), then adds it.
-->
<script lang="ts">
  import type { Track, TrackSource } from '@/domain/media';
  import type { PlayerRegistry, TrackLookupResult } from '@/infrastructure/media-players';
  import { linkTo, trackPagePath } from '@/shared/paths';
  import { Button, TextField } from '@/shared/ui';
  import type { NewTrack } from '../data/TrackRepository';

  let {
    playerRegistry,
    onAdd,
  }: {
    playerRegistry: PlayerRegistry;
    onAdd: (newTrack: NewTrack) => Promise<Track>;
  } = $props();

  type LookupState = { kind: 'idle' } | { kind: 'checking' } | TrackLookupResult;

  let link = $state('');
  let title = $state('');
  let lookup = $state<LookupState>({ kind: 'idle' });
  let isSaving = $state(false);
  let saveError = $state('');
  let addedTrack: Track | undefined = $state();

  const source = $derived(playerRegistry.parseLink(link));
  const isLinkUnrecognised = $derived(link.trim() !== '' && !source);
  const canAdd = $derived(
    source !== undefined &&
      (lookup.kind === 'found' || lookup.kind === 'unknown') &&
      title.trim() !== '' &&
      !isSaving,
  );

  // Check the video whenever a new link is recognised.
  $effect(() => {
    if (source) void checkVideo(source);
    else lookup = { kind: 'idle' };
  });

  let latestCheck = 0;
  async function checkVideo(sourceToCheck: TrackSource) {
    const check = ++latestCheck;
    lookup = { kind: 'checking' };
    const result = await playerRegistry.lookUpTrack(sourceToCheck);
    if (check !== latestCheck) return; // the link changed while checking
    lookup = result;
    title = result.kind === 'found' ? result.title : '';
  }

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (!source || !canAdd) return;

    isSaving = true;
    saveError = '';
    try {
      addedTrack = await onAdd({ title, source });
      link = '';
      title = '';
    } catch (error) {
      saveError = error instanceof Error ? error.message : 'The track could not be added.';
    } finally {
      isSaving = false;
    }
  }
</script>

<form class="add-track-form" onsubmit={handleSubmit} novalidate>
  <TextField
    label="YouTube link"
    type="url"
    bind:value={link}
    oninput={() => (addedTrack = undefined)}
    placeholder="https://www.youtube.com/watch?v=…"
    isInvalid={isLinkUnrecognised || lookup.kind === 'unavailable'}
  />

  <div class="feedback" aria-live="polite">
    {#if isLinkUnrecognised}
      <p class="problem">
        This isn't a YouTube video link. It should look like youtube.com/watch?v=… or youtu.be/…
      </p>
    {:else if lookup.kind === 'checking'}
      <p class="muted">Checking the video…</p>
    {:else if lookup.kind === 'unavailable'}
      <p class="problem">{lookup.reason}</p>
    {:else if lookup.kind === 'unknown'}
      <p class="muted">The video couldn't be checked right now. Enter a title to add it anyway.</p>
    {:else if addedTrack}
      <p>
        Added “{addedTrack.title}”.
        <a href={linkTo(trackPagePath(addedTrack.id))}>Open it</a>
      </p>
    {/if}
  </div>

  {#if lookup.kind === 'found' || lookup.kind === 'unknown'}
    <TextField label="Title" bind:value={title} />
  {/if}

  {#if saveError}
    <p class="problem" role="alert">{saveError}</p>
  {/if}

  <div>
    <Button type="submit" variant="primary" disabled={!canAdd}>
      {isSaving ? 'Adding…' : 'Add track'}
    </Button>
  </div>
</form>

<style>
  .add-track-form {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .feedback:empty {
    display: none;
  }

  .feedback p,
  .problem {
    margin: 0;
  }

  .problem {
    color: var(--color-danger);
  }

  .muted {
    color: var(--color-text-muted);
  }
</style>
