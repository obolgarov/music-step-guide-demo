<!--
  Adds or edits one song section, in a sheet: its name, and its start and end times (each with
  nudges and "Use current time"). Shows why a change can't be made (e.g. sections overlap).
-->
<script lang="ts">
  import { untrack } from 'svelte';
  import type { NewSongSection, StepTime } from '@/domain/choreography';
  import { formatTime } from '@/shared/formatTime';
  import { Button, Sheet, TextField, TimeInput } from '@/shared/ui';

  let {
    mode,
    initialSongSection,
    playhead,
    maxTime,
    problem,
    onSave,
    onClose,
  }: {
    mode: 'add' | 'edit';
    /** What the form starts with. */
    initialSongSection: NewSongSection;
    /** The current playback position, for "Use current time". */
    playhead: StepTime;
    /** The track's length, when known. */
    maxTime?: StepTime;
    /** Why the last save didn't work, if it didn't. */
    problem?: string;
    onSave: (songSection: NewSongSection) => Promise<void>;
    onClose: () => void;
  } = $props();

  // The form starts from the initial song section; after that it holds what the user enters.
  const start = untrack(() => initialSongSection);
  let name = $state(start.name);
  let startTime = $state(start.start);
  let endTime = $state(start.end);
  let isSaving = $state(false);

  const currentTime = $derived(Math.round(playhead * 10) / 10);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (name.trim() === '') return;
    isSaving = true;
    try {
      await onSave({ name, start: startTime, end: endTime });
    } finally {
      isSaving = false;
    }
  }
</script>

<Sheet open title={mode === 'add' ? 'Add song section' : 'Edit song section'} {onClose}>
  <form class="song-section-editor" onsubmit={handleSubmit}>
    <TextField label="Name" placeholder="e.g. Intro, Verse 1, Chorus" bind:value={name} />

    <div class="times">
      <div class="time">
        <TimeInput label="Starts at" bind:value={startTime} max={maxTime} />
        <Button onclick={() => (startTime = currentTime)}>
          Use current time ({formatTime(currentTime, 'tenths')})
        </Button>
      </div>
      <div class="time">
        <TimeInput label="Ends at" bind:value={endTime} max={maxTime} />
        <Button onclick={() => (endTime = currentTime)}>
          Use current time ({formatTime(currentTime, 'tenths')})
        </Button>
      </div>
    </div>

    {#if problem}
      <p class="problem" role="alert">{problem}</p>
    {/if}

    <div class="buttons">
      <Button type="submit" variant="primary" disabled={isSaving || name.trim() === ''}>
        {mode === 'add' ? 'Add song section' : 'Save'}
      </Button>
      <Button onclick={onClose}>Cancel</Button>
    </div>
  </form>
</Sheet>

<style>
  .song-section-editor {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .times {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
  }

  .time {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-2);
  }

  .problem {
    margin: 0;
    color: var(--color-danger);
  }

  .buttons {
    display: flex;
    gap: var(--space-2);
  }
</style>
