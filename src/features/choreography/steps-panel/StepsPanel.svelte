<!--
  The steps of the track being practised: the step reel with its editing actions, and the step
  editor sheet they open. Every change is saved straight away through TrackChoreography.
-->
<script lang="ts">
  import type { DanceStep, NewStep, StepPlacement, StepTime } from '@/domain/choreography';
  import { timeForStepAfter } from '../add-step/addStep';
  import StepEditorSheet from '../step-editor/StepEditorSheet.svelte';
  import StepReel, { type StepReelActions } from '../step-reel/StepReel.svelte';
  import type { TrackChoreography } from '../track-choreography/TrackChoreography.svelte';

  let {
    trackChoreography,
    danceSteps,
    playhead,
    maxTime,
    onJump,
  }: {
    trackChoreography: TrackChoreography;
    danceSteps: readonly DanceStep[];
    /** The current playback position, in choreography time. */
    playhead: StepTime;
    /** The track's length, when known. */
    maxTime?: StepTime;
    onJump: (time: StepTime) => void;
  } = $props();

  type EditorRequest =
    { mode: 'add'; initialStep: NewStep } | { mode: 'edit'; step: StepPlacement };
  let editorRequest: EditorRequest | undefined = $state();
  /** Why the last change asked for here couldn't be made. */
  let problem: string | undefined = $state();

  const roundToTenth = (time: StepTime) => Math.round(time * 10) / 10;

  const actions: StepReelActions = {
    addStepAtPlayhead: () =>
      (editorRequest = { mode: 'add', initialStep: { at: roundToTenth(playhead) } }),
    editStep: (step) => (editorRequest = { mode: 'edit', step }),
    moveStepToPlayhead: async (step) => {
      problem = await trackChoreography.moveStep(step.id, roundToTenth(playhead));
    },
    addStepAfter: (step) =>
      (editorRequest = {
        mode: 'add',
        initialStep: { at: timeForStepAfter(trackChoreography.choreography, step) },
      }),
    deleteStep: async (step) => {
      problem = await trackChoreography.deleteStep(step.id);
    },
  };

  async function save(request: EditorRequest, values: NewStep) {
    problem =
      request.mode === 'add'
        ? await trackChoreography.addStep(values)
        : await trackChoreography.editStep(request.step.id, {
            at: values.at,
            danceStepId: values.danceStepId,
            note: values.note,
          });
    if (!problem) editorRequest = undefined;
  }
</script>

<div class="steps-panel">
  {#if problem}
    <p class="problem" role="alert">{problem}</p>
  {/if}

  <StepReel
    choreography={trackChoreography.choreography}
    {danceSteps}
    {playhead}
    {onJump}
    {actions}
  />
</div>

{#if editorRequest}
  {@const request = editorRequest}
  <StepEditorSheet
    mode={request.mode}
    initialStep={request.mode === 'add' ? request.initialStep : request.step}
    {danceSteps}
    {playhead}
    {maxTime}
    onSave={(values) => save(request, values)}
    onClose={() => (editorRequest = undefined)}
  />
{/if}

<style>
  .steps-panel {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .problem {
    margin: 0;
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-danger);
    border-radius: var(--radius-small);
    color: var(--color-danger);
  }
</style>
