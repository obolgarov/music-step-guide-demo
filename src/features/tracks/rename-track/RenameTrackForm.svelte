<!-- Renames a track in place: a title field (focused when shown) with Save and Cancel. -->
<script lang="ts">
  import { untrack } from 'svelte';
  import { Button, TextField } from '@/shared/ui';

  let {
    currentTitle,
    onSave,
    onCancel,
  }: {
    currentTitle: string;
    onSave: (title: string) => Promise<void>;
    onCancel: () => void;
  } = $props();

  // Starts from the current title; after that it's what the user types.
  let newTitle = $state(untrack(() => currentTitle));

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (newTitle.trim() !== '') await onSave(newTitle);
  }

  function focusOnMount(element: HTMLElement) {
    element.focus();
  }
</script>

<form class="rename-track-form" onsubmit={handleSubmit}>
  <TextField
    label={`New title for ${currentTitle}`}
    isLabelHidden
    bind:value={newTitle}
    onkeydown={(event) => event.key === 'Escape' && onCancel()}
    {@attach focusOnMount}
  />
  <div class="buttons">
    <Button type="submit" variant="primary" disabled={newTitle.trim() === ''}>Save</Button>
    <Button onclick={onCancel}>Cancel</Button>
  </div>
</form>

<style>
  .rename-track-form {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .buttons {
    display: flex;
    gap: var(--space-2);
  }
</style>
