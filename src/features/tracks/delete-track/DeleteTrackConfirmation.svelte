<!-- Asks the user to confirm deleting a track (and all its steps). -->
<script lang="ts">
  import { Button } from '@/shared/ui';

  let {
    trackTitle,
    onConfirm,
    onCancel,
  }: {
    trackTitle: string;
    onConfirm: () => Promise<void>;
    onCancel: () => void;
  } = $props();
</script>

<div class="delete-track-confirmation" role="group" aria-label="Confirm delete">
  <p>Delete “{trackTitle}” and all its steps?</p>
  <div class="buttons">
    <Button variant="danger" onclick={onConfirm}>Delete</Button>
    <Button onclick={onCancel}>Cancel</Button>
  </div>
</div>

<style>
  .delete-track-confirmation {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding-top: var(--space-2);
    border-top: 1px solid var(--color-border);
  }

  p {
    margin: 0;
  }

  .buttons {
    display: flex;
    gap: var(--space-2);
  }
</style>
