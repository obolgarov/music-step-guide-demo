<!--
  The step catalog page (#/catalog): search all dance steps, add your own, and edit or delete
  them. Built-in dance steps are shown too, read-only.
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
  <header>
    <h1>Step catalog</h1>
    <p class="intro">
      All the dance steps you can place in a track: the built-in ones and your own.
    </p>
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
    <section aria-labelledby="your-steps-heading">
      <div class="section-header">
        <h2 id="your-steps-heading">Your steps</h2>
        <Button onclick={() => (editorRequest = { mode: 'add' })}>+ Add dance step</Button>
      </div>
      {#if catalog.userDanceSteps.length > 0}
        <ul class="step-grid">
          {#each catalog.userDanceSteps as danceStep (danceStep.id)}
            <li>
              <DanceStepCard
                {danceStep}
                onEdit={() => (editorRequest = { mode: 'edit', danceStep })}
                onDelete={() => askToDelete(danceStep)}
              />
            </li>
          {/each}
        </ul>
      {:else}
        <p class="empty">
          {catalog.search.trim() ? 'None of your steps match.' : "You haven't added any steps yet."}
        </p>
      {/if}
    </section>

    <section aria-labelledby="built-in-steps-heading">
      <h2 id="built-in-steps-heading">Built-in steps</h2>
      {#if catalog.builtInDanceSteps.length > 0}
        <ul class="step-grid">
          {#each catalog.builtInDanceSteps as danceStep (danceStep.id)}
            <li><DanceStepCard {danceStep} /></li>
          {/each}
        </ul>
      {:else}
        <p class="empty">No built-in steps match.</p>
      {/if}
    </section>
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

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    margin-bottom: var(--space-3);
  }

  h2 {
    font-size: var(--font-size-title);
  }

  section > h2 {
    margin-bottom: var(--space-3);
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
