<!-- Asks the user to confirm throwing away their changes to a built-in track's steps. -->
<script lang="ts">
  import { Button } from '@/shared/ui';

  let { onConfirm, onCancel }: { onConfirm: () => Promise<void>; onCancel: () => void } = $props();
</script>

<div class="reset-confirmation" role="group" aria-label="Confirm reset">
  <p>
    Reset to the default steps and song sections? Your changes to this track's steps will be lost.
  </p>
  <div class="buttons">
    <Button variant="danger" onclick={onConfirm}>Reset</Button>
    <Button onclick={onCancel}>Cancel</Button>
  </div>
</div>

<style>
  .reset-confirmation {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding: var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-medium);
    background: var(--color-surface);
  }

  p {
    margin: 0;
  }

  .buttons {
    display: flex;
    gap: var(--space-2);
  }
</style>
