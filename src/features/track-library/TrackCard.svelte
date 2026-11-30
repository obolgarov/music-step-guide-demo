<!--
  One track in the library. The title opens the track page. The "⋯" menu renames it (in the card)
  and, when a delete action is given, deletes it after confirmation. Built-in tracks get no delete.
-->
<script lang="ts">
  import type { Track } from '@/domain/media';
  import { ActionMenu, type ActionMenuItem } from '@/shared/ui';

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
  let newTitle = $state('');
  let problem = $state('');

  const sourceLabels: Record<Track['source']['kind'], string> = { youtube: 'YouTube' };

  function startRenaming() {
    newTitle = track.title;
    problem = '';
    mode = 'renaming';
  }

  async function saveTitle(event: SubmitEvent) {
    event.preventDefault();
    if (newTitle.trim() === '') return;
    await run(() => onRename(newTitle));
  }

  async function confirmDelete() {
    await run(() => onDelete?.() ?? Promise.resolve());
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

  const menuItems: ActionMenuItem[] = $derived([
    { label: 'Rename', onSelect: startRenaming },
    ...(onDelete
      ? [{ label: 'Delete', onSelect: () => (mode = 'confirmingDelete'), isDestructive: true }]
      : []),
  ]);

  function focusOnMount(element: HTMLElement) {
    element.focus();
  }
</script>

<article class="track-card" aria-label={track.title}>
  {#if mode === 'renaming'}
    <form class="rename-form" onsubmit={saveTitle}>
      <label>
        <span class="visually-hidden">New title for {track.title}</span>
        <input
          type="text"
          bind:value={newTitle}
          onkeydown={(event) => event.key === 'Escape' && (mode = 'viewing')}
          {@attach focusOnMount}
        />
      </label>
      <div class="buttons">
        <button type="submit" class="primary" disabled={newTitle.trim() === ''}>Save</button>
        <button type="button" onclick={() => (mode = 'viewing')}>Cancel</button>
      </div>
    </form>
  {:else}
    <div class="summary">
      <a class="title" href={`#/track/${encodeURIComponent(track.id)}`}>{track.title}</a>
      <ActionMenu label={`Actions for ${track.title}`} items={menuItems} />
    </div>
    <p class="source">{sourceLabels[track.source.kind]}</p>

    {#if mode === 'confirmingDelete'}
      <div class="confirm" role="group" aria-label="Confirm delete">
        <p>Delete “{track.title}” and all its steps?</p>
        <div class="buttons">
          <button type="button" class="danger" onclick={confirmDelete}>Delete</button>
          <button type="button" onclick={() => (mode = 'viewing')}>Cancel</button>
        </div>
      </div>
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
  .confirm p,
  .problem {
    margin: 0;
  }

  .source {
    color: var(--color-text-muted);
    font-size: var(--font-size-small);
  }

  .confirm {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding-top: var(--space-2);
    border-top: 1px solid var(--color-border);
  }

  .rename-form {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  input {
    width: 100%;
    min-height: var(--touch-target-size);
    padding: 0 var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-small);
    background: var(--color-background);
    color: var(--color-text);
    font: inherit;
  }

  .buttons {
    display: flex;
    gap: var(--space-2);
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

  button.primary {
    border-color: var(--color-accent);
    background: var(--color-accent);
    color: var(--color-accent-text);
  }

  button.danger {
    border-color: var(--color-danger);
    background: var(--color-danger);
    color: var(--color-surface);
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .problem {
    color: var(--color-danger);
  }

  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
