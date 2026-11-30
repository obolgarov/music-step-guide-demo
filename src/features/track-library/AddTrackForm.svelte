<!--
  Adds a track from a pasted link: recognises the link, checks the video and fills in its title
  (which the user can change), then adds it.
-->
<script lang="ts">
  import type { Track, TrackSource } from '@/domain/media';
  import type { PlayerRegistry, TrackLookupResult } from '@/features/playback';
  import type { NewTrack } from '@/infrastructure/repositories';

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
  <label>
    <span class="label-text">YouTube link</span>
    <input
      type="url"
      bind:value={link}
      oninput={() => (addedTrack = undefined)}
      placeholder="https://www.youtube.com/watch?v=…"
      autocomplete="off"
      aria-invalid={isLinkUnrecognised || lookup.kind === 'unavailable'}
    />
  </label>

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
        <a href={`#/track/${encodeURIComponent(addedTrack.id)}`}>Open it</a>
      </p>
    {/if}
  </div>

  {#if lookup.kind === 'found' || lookup.kind === 'unknown'}
    <label>
      <span class="label-text">Title</span>
      <input type="text" bind:value={title} autocomplete="off" />
    </label>
  {/if}

  {#if saveError}
    <p class="problem" role="alert">{saveError}</p>
  {/if}

  <div>
    <button type="submit" class="primary" disabled={!canAdd}>
      {isSaving ? 'Adding…' : 'Add track'}
    </button>
  </div>
</form>

<style>
  .add-track-form {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  label {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .label-text {
    font-weight: var(--font-weight-bold);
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

  input[aria-invalid='true'] {
    border-color: var(--color-danger);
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

  .primary {
    min-height: var(--touch-target-size);
    padding: 0 var(--space-4);
    border: 0;
    border-radius: var(--radius-small);
    background: var(--color-accent);
    color: var(--color-accent-text);
    font: inherit;
    font-weight: var(--font-weight-bold);
    cursor: pointer;
  }

  .primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
