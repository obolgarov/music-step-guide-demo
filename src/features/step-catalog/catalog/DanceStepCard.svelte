<!--
  One dance step in the catalog: its image, name and description. A user's own dance step also
  has a "⋯" menu to edit or delete it (built-in dance steps can't be changed).
-->
<script lang="ts">
  import type { DanceStep } from '@/domain/choreography';
  import { ActionMenu, ImageWithFallback } from '@/shared/ui';

  let {
    danceStep,
    onEdit,
    onDelete,
  }: {
    danceStep: DanceStep;
    /** Leave out for built-in dance steps. */
    onEdit?: () => void;
    onDelete?: () => void;
  } = $props();
</script>

<article class="dance-step-card" aria-label={danceStep.name}>
  <span class="image" aria-hidden="true">
    <ImageWithFallback src={danceStep.image.url} fallbackText={danceStep.name} />
  </span>
  <div class="text">
    <h3>{danceStep.name}</h3>
    {#if danceStep.description}<p>{danceStep.description}</p>{/if}
  </div>
  {#if onEdit && onDelete}
    <ActionMenu
      label={`Actions for ${danceStep.name}`}
      items={[
        { label: 'Edit', onSelect: onEdit },
        { label: 'Delete', onSelect: onDelete, isDestructive: true },
      ]}
    />
  {/if}
</article>

<style>
  .dance-step-card {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    padding: var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-medium);
    background: var(--color-surface);
  }

  .image {
    flex: none;
    width: 4.5rem;
    height: 4.5rem;
    overflow: hidden;
    border-radius: var(--radius-small);
    background: var(--color-surface-muted);
  }

  .text {
    flex: 1;
    min-width: 0;
  }

  h3 {
    margin: 0 0 var(--space-1);
    font-size: var(--font-size-body);
  }

  p {
    margin: 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-small);
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
