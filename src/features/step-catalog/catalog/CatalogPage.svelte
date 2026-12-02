<!--
  The step catalog page (#/catalog): search the dance steps, add new ones, and edit or delete
  them. Built-in dance steps are listed first, like any other step, but can't be deleted.
-->
<script lang="ts">
  import type { DanceStep } from '@/domain/choreography';
  import { Button, TextField } from '@/shared/ui';
  import DanceStepEditorSheet from '../dance-step-editor/DanceStepEditorSheet.svelte';
  import type { DanceStepUsage } from '../delete-dance-step/deleteDanceStep';
  import DeleteDanceStepConfirmation from '../delete-dance-step/DeleteDanceStepConfirmation.svelte';
  import { stepCatalogDependencies } from '../dependencies';
  import DanceStepCard from './DanceStepCard.svelte';
  import { StepCatalog } from './StepCatalog.svelte';

  const catalog = new StepCatalog(stepCatalogDependencies.use());
  void catalog.load();

  type EditorRequest = { mode: 'add' } | { mode: 'edit'; danceStep: DanceStep };
  let editorRequest: EditorRequest | undefined = $state();
  let deleteRequest: { danceStep: DanceStep; usages: DanceStepUsage[] } | undefined = $state();

  async function askToDelete(danceStep: DanceStep) {
    deleteRequest = { danceStep, usages: await catalog.findUsage(danceStep.id) };
  }
</script>

<div class="catalog-page">
  <header class="page-header">
    <div>
      <h1>Step catalog</h1>
      <p class="intro">All the dance steps you can place in a track.</p>
    </div>
    <Button onclick={() => (editorRequest = { mode: 'add' })}>+ Add dance step</Button>
  </header>

  <div class="search">
    <TextField
      label="Search steps"
      isLabelHidden
      placeholder="Search steps"
      bind:value={catalog.search}
    />
  </div>

  {#if catalog.isLoaded}
    {#if catalog.matchingDanceSteps.length > 0}
      <ul class="step-grid" aria-label="Dance steps">
        {#each catalog.matchingDanceSteps as danceStep (danceStep.id)}
          <li>
            <DanceStepCard
              {danceStep}
              onEdit={() => (editorRequest = { mode: 'edit', danceStep })}
              onDelete={danceStep.origin === 'user' ? () => askToDelete(danceStep) : undefined}
            />
          </li>
        {/each}
      </ul>
    {:else}
      <p class="empty">No steps match.</p>
    {/if}
  {/if}
</div>

{#if editorRequest}
  {@const request = editorRequest}
  <DanceStepEditorSheet
    mode={request.mode}
    initialDanceStep={request.mode === 'edit' ? request.danceStep : undefined}
    onSave={async (values) => {
      if (request.mode === 'add') await catalog.addDanceStep(values);
      else await catalog.editDanceStep(request.danceStep.id, values);
      editorRequest = undefined;
    }}
    onClose={() => (editorRequest = undefined)}
  />
{/if}

{#if deleteRequest}
  {@const request = deleteRequest}
  <DeleteDanceStepConfirmation
    danceStepName={request.danceStep.name}
    usages={request.usages}
    onConfirm={async () => {
      await catalog.deleteDanceStep(request.danceStep.id);
      deleteRequest = undefined;
    }}
    onClose={() => (deleteRequest = undefined)}
  />
{/if}

<style>
  .catalog-page {
    display: flex;
    flex-direction: column;
    gap: var(--space-6);
  }

  .intro,
  .empty {
    margin: var(--space-1) 0 0;
    color: var(--color-text-muted);
  }

  .search {
    max-width: 30rem;
  }

  .page-header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--space-3);
  }

  .step-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr));
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
</style>
