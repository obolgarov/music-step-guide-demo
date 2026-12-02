<!--
  Adds or edits a dance step, in a sheet: name, description and an image link,
  with a preview of the image (or a message when it can't be loaded).
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import { Button, ImageWithFallback, Sheet, TextArea, TextField } from '@/shared/ui';
  import type { DanceStepDetails } from '../data/DanceStepRepository';
  import { isImageLink } from './isImageLink';

  let {
    mode,
    initialDanceStep,
    onSave,
    onClose,
  }: {
    mode: 'add' | 'edit';
    initialDanceStep?: DanceStepDetails;
    onSave: (danceStep: DanceStepDetails) => Promise<void>;
    onClose: () => void;
  } = $props();

  // The form starts from the initial dance step; after that it holds what the user enters.
  const start = untrack(() => initialDanceStep);
  let name = $state(start?.name ?? '');
  let description = $state(start?.description ?? '');
  let imageLink = $state(start?.image.url ?? '');
  let problem = $state('');
  let isSaving = $state(false);

  // The image a dance step already has stays valid (built-in images are paths inside the app).
  const hasImageLink = $derived(imageLink.trim() === start?.image.url || isImageLink(imageLink));
  const canSave = $derived(name.trim() !== '' && hasImageLink && !isSaving);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (!canSave) return;
    isSaving = true;
    try {
      await onSave({ name, description, image: { kind: 'url', url: imageLink.trim() } });
    } catch (error) {
      problem = error instanceof Error ? error.message : 'The dance step could not be saved.';
    } finally {
      isSaving = false;
    }
  }
</script>

<Sheet open title={mode === 'add' ? 'Add dance step' : 'Edit dance step'} {onClose}>
  <!-- The image link is checked here, so built-in images (paths, not web addresses) can be kept. -->
  <form class="dance-step-editor" novalidate onsubmit={handleSubmit}>
    <TextField label="Name" placeholder="e.g. Spin" bind:value={name} />
    <TextArea label="Description" placeholder="How to do the move" bind:value={description} />
    <TextField
      label="Image link"
      type="url"
      placeholder="https://…"
      bind:value={imageLink}
      isInvalid={imageLink.trim() !== '' && !hasImageLink}
    />

    <div class="preview" aria-live="polite">
      {#if hasImageLink}
        <span class="preview-image">
          <ImageWithFallback
            src={imageLink.trim()}
            alt="Image preview"
            fallbackText="The image couldn't be loaded. Check the link."
          />
        </span>
      {:else if imageLink.trim() !== ''}
        <p class="hint">Enter a web address starting with https://</p>
      {:else}
        <p class="hint">Paste a link to an image of the move.</p>
      {/if}
    </div>

    {#if problem}
      <p class="problem" role="alert">{problem}</p>
    {/if}

    <div class="buttons">
      <Button type="submit" variant="primary" disabled={!canSave}>
        {mode === 'add' ? 'Add dance step' : 'Save'}
      </Button>
      <Button onclick={onClose}>Cancel</Button>
    </div>
  </form>
</Sheet>

<style>
  .dance-step-editor {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .preview-image {
    display: block;
    width: 8rem;
    height: 8rem;
    overflow: hidden;
    border-radius: var(--radius-medium);
    background: var(--color-surface-muted);
  }

  .hint,
  .problem {
    margin: 0;
  }

  .hint {
    color: var(--color-text-muted);
    font-size: var(--font-size-small);
  }

  .problem {
    color: var(--color-danger);
  }

  .buttons {
    display: flex;
    gap: var(--space-2);
  }
</style>
