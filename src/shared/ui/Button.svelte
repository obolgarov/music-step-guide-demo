<!--
  The app's button. Variants: "normal" (default), "primary" (the main action) and "danger"
  (destructive actions). Any other button attribute (type, disabled, onclick, …) is passed on.
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';

  let {
    variant = 'normal',
    children,
    ...buttonAttributes
  }: HTMLButtonAttributes & {
    variant?: 'normal' | 'primary' | 'danger';
    children: Snippet;
  } = $props();
</script>

<button type="button" class="button {variant}" {...buttonAttributes}>
  {@render children()}
</button>

<style>
  .button {
    min-height: var(--touch-target-size);
    padding: 0 var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-small);
    background: var(--color-surface-muted);
    color: var(--color-text);
    font: inherit;
    cursor: pointer;
  }

  .primary {
    border-color: var(--color-accent);
    background: var(--color-accent);
    color: var(--color-accent-text);
    font-weight: var(--font-weight-bold);
  }

  .danger {
    border-color: var(--color-danger);
    background: var(--color-danger);
    color: var(--color-surface);
  }

  .button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
