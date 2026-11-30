<!--
  A labelled text input. The label can be hidden visually (it's still read by screen readers).
  `value` can be bound; any other input attribute (type, placeholder, oninput, …) is passed on.
-->
<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  let {
    label,
    value = $bindable(''),
    isLabelHidden = false,
    isInvalid = false,
    ...inputAttributes
  }: HTMLInputAttributes & {
    label: string;
    value?: string;
    isLabelHidden?: boolean;
    isInvalid?: boolean;
  } = $props();
</script>

<label class="text-field">
  <span class="label" class:visually-hidden={isLabelHidden}>{label}</span>
  <input type="text" autocomplete="off" bind:value aria-invalid={isInvalid} {...inputAttributes} />
</label>

<style>
  .text-field {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .label {
    font-weight: var(--font-weight-bold);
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

  input[aria-invalid='true'] {
    border-color: var(--color-danger);
  }
</style>
