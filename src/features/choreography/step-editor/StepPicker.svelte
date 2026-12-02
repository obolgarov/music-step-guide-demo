<!--
  Chooses the dance step for a step placement: a search field and a list of the catalog's steps
  (with images), plus "No step" for an unnamed step. `selectedId` can be bound; undefined means
  no step.
-->
<script lang="ts">
  import type { DanceStep, DanceStepId } from '@/domain/choreography';
  import { ImageWithFallback, TextField } from '@/shared/ui';

  let {
    danceSteps,
    selectedId = $bindable(),
  }: { danceSteps: readonly DanceStep[]; selectedId?: DanceStepId } = $props();

  let search = $state('');

  const matchingSteps = $derived(
    danceSteps.filter((danceStep) =>
      danceStep.name.toLowerCase().includes(search.trim().toLowerCase()),
    ),
  );
</script>

<fieldset class="step-picker">
  <legend>Dance step</legend>
  <TextField label="Search steps" isLabelHidden placeholder="Search steps" bind:value={search} />

  <div class="options">
    <label class="option" class:selected={selectedId === undefined}>
      <input
        type="radio"
        name="dance-step"
        checked={selectedId === undefined}
        onchange={() => (selectedId = undefined)}
      />
      <span class="thumbnail unnamed" aria-hidden="true">◇</span>
      <span>No step <span class="hint">(unnamed)</span></span>
    </label>

    {#each matchingSteps as danceStep (danceStep.id)}
      <label class="option" class:selected={selectedId === danceStep.id}>
        <input
          type="radio"
          name="dance-step"
          checked={selectedId === danceStep.id}
          onchange={() => (selectedId = danceStep.id)}
        />
        <span class="thumbnail" aria-hidden="true">
          <ImageWithFallback src={danceStep.image.url} fallbackText="" />
        </span>
        <span>{danceStep.name}</span>
      </label>
    {:else}
      <p class="no-matches">No steps match “{search}”.</p>
    {/each}
  </div>
</fieldset>

<style>
  .step-picker {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  legend {
    margin-bottom: var(--space-1);
    padding: 0;
    font-weight: var(--font-weight-bold);
  }

  .options {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    max-height: 14rem;
    overflow-y: auto;
  }

  .option {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-height: var(--touch-target-size);
    padding: var(--space-1) var(--space-2);
    border: 1px solid transparent;
    border-radius: var(--radius-small);
    cursor: pointer;
  }

  .option:hover {
    background: var(--color-surface-muted);
  }

  .option.selected {
    border-color: var(--color-accent);
    background: var(--color-surface-muted);
  }

  .option:focus-within {
    outline: 2px solid var(--color-focus-ring);
    outline-offset: 1px;
  }

  input[type='radio'] {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  .thumbnail {
    flex: none;
    width: 2.5rem;
    height: 2.5rem;
    overflow: hidden;
    border-radius: var(--radius-small);
    background: var(--color-surface-muted);
  }

  .thumbnail.unnamed {
    display: grid;
    place-items: center;
    border: 2px dashed var(--color-border);
    color: var(--color-text-muted);
  }

  .hint,
  .no-matches {
    color: var(--color-text-muted);
  }

  .no-matches {
    margin: 0;
    padding: var(--space-2);
  }
</style>
