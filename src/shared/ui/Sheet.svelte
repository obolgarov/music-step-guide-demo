<!--
  A modal panel for editing: a centred dialog on wide screens, a bottom sheet on narrow screens.
  Built on the native <dialog>, so focus stays inside it and Escape closes it. Shown while `open`
  is true; `onClose` is called when the user closes it (Escape, the × button or the backdrop).
-->
<script lang="ts">
  import type { Snippet } from 'svelte';

  let {
    open,
    title,
    onClose,
    children,
  }: { open: boolean; title: string; onClose: () => void; children: Snippet } = $props();

  let dialog: HTMLDialogElement;

  $effect(() => {
    if (open && !dialog.open) {
      // jsdom (tests) doesn't implement showModal; the open attribute shows the dialog there.
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    } else if (!open && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
  });

  function handleCancel(event: Event) {
    event.preventDefault(); // the parent decides; `open` closes the dialog
    onClose();
  }

  function handleBackdropClick(event: MouseEvent) {
    if (event.target === dialog) onClose();
  }
</script>

<dialog
  bind:this={dialog}
  class="sheet"
  aria-labelledby="sheet-title"
  oncancel={handleCancel}
  onclick={handleBackdropClick}
>
  {#if open}
    <div class="content">
      <header>
        <h2 id="sheet-title">{title}</h2>
        <button type="button" class="close" aria-label="Close" onclick={onClose}>×</button>
      </header>
      {@render children()}
    </div>
  {/if}
</dialog>

<style>
  .sheet {
    width: min(32rem, 100% - 2 * var(--space-4));
    max-height: min(90vh, 48rem);
    padding: 0;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-medium);
    background: var(--color-surface);
    color: var(--color-text);
    box-shadow: 0 16px 48px rgb(0 0 0 / 0.25);
  }

  .sheet::backdrop {
    background: rgb(0 0 0 / 0.4);
  }

  .content {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding: var(--space-4);
  }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  h2 {
    font-size: var(--font-size-title);
  }

  .close {
    width: var(--touch-target-size);
    height: var(--touch-target-size);
    border: 0;
    border-radius: var(--radius-small);
    background: transparent;
    color: var(--color-text-muted);
    font-size: var(--font-size-heading);
    line-height: 1;
    cursor: pointer;
  }

  .close:hover {
    background: var(--color-surface-muted);
  }

  /* Narrow screens: a bottom sheet across the full width. */
  @media (max-width: 599px) {
    .sheet {
      width: 100%;
      max-width: 100%;
      max-height: 90vh;
      margin: auto 0 0;
      border-radius: var(--radius-medium) var(--radius-medium) 0 0;
    }
  }
</style>
