<!--
  Adds or edits one step placement, in a sheet: the dance step (or none, for an unnamed step),
  the start time with nudges and "Use current time", and an optional note.
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import type { DanceStep, DanceStepId, NewStep, StepTime } from '@/domain/choreography';
  import { formatTime } from '@/shared/formatTime';
  import { Button, Sheet, TextField, TimeInput } from '@/shared/ui';
  import StepPicker from './StepPicker.svelte';

  let {
    mode,
    initialStep,
    danceSteps,
    playhead,
    maxTime,
    onSave,
    onClose,
  }: {
    mode: 'add' | 'edit';
    /** What the form starts with. */
    initialStep: NewStep;
    danceSteps: readonly DanceStep[];
    /** The current playback position, for "Use current time". */
    playhead: StepTime;
    /** The track's length, when known. */
    maxTime?: StepTime;
    onSave: (step: NewStep) => Promise<void>;
    onClose: () => void;
  } = $props();

  // The form starts from the initial step; after that it holds what the user enters.
  const start = untrack(() => initialStep);
  let at = $state(start.at);
  let danceStepId: DanceStepId | undefined = $state(start.danceStepId);
  let note = $state(start.note ?? '');
  let isSaving = $state(false);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    isSaving = true;
    try {
      await onSave({ at, ...(danceStepId && { danceStepId }), note });
    } finally {
      isSaving = false;
    }
  }
</script>

<Sheet open title={mode === 'add' ? 'Add step' : 'Edit step'} {onClose}>
  <form class="step-editor" onsubmit={handleSubmit}>
    <StepPicker {danceSteps} bind:selectedId={danceStepId} />

    <div class="time">
      <TimeInput label="Starts at" bind:value={at} max={maxTime} />
      <Button onclick={() => (at = Math.round(playhead * 10) / 10)}>
        Use current time ({formatTime(playhead, 'tenths')})
      </Button>
    </div>

    <TextField
      label="Note (optional)"
      placeholder="e.g. start on the left foot"
      bind:value={note}
    />

    <div class="buttons">
      <Button type="submit" variant="primary" disabled={isSaving}>
        {mode === 'add' ? 'Add step' : 'Save'}
      </Button>
      <Button onclick={onClose}>Cancel</Button>
    </div>
  </form>
</Sheet>

<style>
  .step-editor {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .time {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-2);
  }

  .buttons {
    display: flex;
    gap: var(--space-2);
  }
</style>
