<!--
  One track in the track list. The title opens the track page. The "⋯" menu renames the track
  (in the card) and, when a delete action is given, deletes it after confirmation. Built-in
  tracks get no delete.
-->
<script lang="ts">
  import type { Track } from '@/domain/media';
  import { linkTo, trackPagePath } from '@/shared/paths';
  import { ActionMenu, type ActionMenuItem } from '@/shared/ui';
  import DeleteTrackConfirmation from '../delete-track/DeleteTrackConfirmation.svelte';
  import RenameTrackForm from '../rename-track/RenameTrackForm.svelte';

  let {
    track,
    onRename,
    onDelete,
  }: {
    track: Track;
    onRename: (title: string) => Promise<void>;
    /** Leave out for tracks that can't be deleted (built-in tracks). */
    onDelete?: () => Promise<void>;
  } = $props();

  type Mode = 'viewing' | 'renaming' | 'confirmingDelete';
  let mode: Mode = $state('viewing');
  let problem = $state('');

  const sourceLabels: Record<Track['source']['kind'], string> = { youtube: 'YouTube' };

  const menuItems: ActionMenuItem[] = $derived([
    { label: 'Rename', onSelect: () => show('renaming') },
    ...(onDelete
      ? [{ label: 'Delete', onSelect: () => show('confirmingDelete'), isDestructive: true }]
      : []),
  ]);

  function show(newMode: Mode) {
    problem = '';
    mode = newMode;
  }

  /** Runs a change and goes back to viewing, or shows what went wrong. */
  async function run(change: () => Promise<void>) {
    try {
      await change();
      mode = 'viewing';
    } catch (error) {
      problem = error instanceof Error ? error.message : 'Something went wrong.';
    }
  }
</script>

<article class="track-card" aria-label={track.title}>
  {#if mode === 'renaming'}
    <RenameTrackForm
      currentTitle={track.title}
      onSave={(title) => run(() => onRename(title))}
      onCancel={() => show('viewing')}
    />
  {:else}
    <div class="summary">
      <a class="title" href={linkTo(trackPagePath(track.id))}>{track.title}</a>
      <ActionMenu label={`Actions for ${track.title}`} items={menuItems} />
    </div>
    <p class="source">{sourceLabels[track.source.kind]}</p>

    {#if mode === 'confirmingDelete' && onDelete}
      <DeleteTrackConfirmation
        trackTitle={track.title}
        onConfirm={() => run(onDelete)}
        onCancel={() => show('viewing')}
      />
    {/if}
  {/if}

  {#if problem}
    <p class="problem" role="alert">{problem}</p>
  {/if}
</article>

<style>
  .track-card {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-3) var(--space-3) var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-medium);
    background: var(--color-surface);
  }

  .summary {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .title {
    padding-top: var(--space-2);
    color: var(--color-text);
    font-weight: var(--font-weight-bold);
    text-decoration: none;
    overflow-wrap: anywhere;
  }

  .title:hover {
    text-decoration: underline;
  }

  .source,
  .problem {
    margin: 0;
  }

  .source {
    color: var(--color-text-muted);
    font-size: var(--font-size-small);
  }

  .problem {
    color: var(--color-danger);
  }
</style>
