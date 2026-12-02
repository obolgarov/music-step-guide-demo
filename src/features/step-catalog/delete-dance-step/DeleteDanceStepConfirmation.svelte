<!--
  Asks the user to confirm deleting one of their dance steps. When tracks use it, it lists them
  and explains that those steps stay in place as unnamed steps.
-->
<script lang="ts">
  import { Button, Sheet } from '@/shared/ui';
  import type { DanceStepUsage } from './deleteDanceStep';

  let {
    danceStepName,
    usages,
    onConfirm,
    onClose,
  }: {
    danceStepName: string;
    usages: readonly DanceStepUsage[];
    onConfirm: () => Promise<void>;
    onClose: () => void;
  } = $props();
</script>

<Sheet open title={`Delete “${danceStepName}”?`} {onClose}>
  <div class="delete-confirmation">
    {#if usages.length === 0}
      <p>It isn't used in any track.</p>
    {:else}
      <p>It's used in:</p>
      <ul>
        {#each usages as usage (usage.trackId)}
          <li>
            {usage.trackTitle}
            <span class="count">
              ({usage.stepCount}
              {usage.stepCount === 1 ? 'step' : 'steps'})
            </span>
          </li>
        {/each}
      </ul>
      <p>Those steps stay where they are, as unnamed steps.</p>
    {/if}
    <div class="buttons">
      <Button variant="danger" onclick={onConfirm}>Delete</Button>
      <Button onclick={onClose}>Cancel</Button>
    </div>
  </div>
</Sheet>

<style>
  .delete-confirmation {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  p,
  ul {
    margin: 0;
  }

  .count {
    color: var(--color-text-muted);
  }

  .buttons {
    display: flex;
    gap: var(--space-2);
  }
</style>
