<!--
  A labelled multi-line text input. `value` can be bound; other textarea attributes (rows,
  placeholder, …) are passed on.
-->
<script lang="ts">
  import type { HTMLTextareaAttributes } from 'svelte/elements';

  let {
    label,
    value = $bindable(''),
    ...textareaAttributes
  }: HTMLTextareaAttributes & { label: string; value?: string } = $props();
</script>

<label class="text-area">
  <span class="label">{label}</span>
  <textarea rows="3" bind:value {...textareaAttributes}></textarea>
</label>

<style>
  .text-area {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .label {
    font-weight: var(--font-weight-bold);
  }

  textarea {
    width: 100%;
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-small);
    background: var(--color-background);
    color: var(--color-text);
    font: inherit;
    resize: vertical;
  }
</style>
