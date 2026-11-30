<!--
  The song sections of the track being practised, kept apart from the steps: a quiet row of chips,
  one per section, with the current section highlighted. Pressing a chip jumps to the section's
  start; its "⋯" menu edits it. "+ Add section" opens the editor at the playhead. The row wraps on
  wide screens and scrolls sideways on narrow ones.
-->
<script lang="ts">
  import type { NewSongSection, SongSection, StepTime } from '@/domain/choreography';
  import { formatTime } from '@/shared/formatTime';
  import { ActionMenu, type ActionMenuItem } from '@/shared/ui';
  import { proposeSongSectionTimes } from '../add-song-section/addSongSection';
  import type { TrackChoreography } from '../track-choreography/TrackChoreography.svelte';
  import SongSectionEditorSheet from './SongSectionEditorSheet.svelte';

  let {
    trackChoreography,
    playhead,
    maxTime,
    onJump,
  }: {
    trackChoreography: TrackChoreography;
    /** The current playback position, in choreography time. */
    playhead: StepTime;
    /** The track's length, when known. */
    maxTime?: StepTime;
    onJump: (time: StepTime) => void;
  } = $props();

  type EditorRequest =
    | { mode: 'add'; initialSongSection: NewSongSection }
    | { mode: 'edit'; songSection: SongSection };
  let editorRequest: EditorRequest | undefined = $state();
  let editorProblem: string | undefined = $state();
  /** Why the last change made from a chip's menu couldn't be made. */
  let problem: string | undefined = $state();

  const songSections = $derived(trackChoreography.choreography.songSections);
  const currentSongSection = $derived(trackChoreography.choreography.songSectionAt(playhead));

  function openEditor(request: EditorRequest) {
    editorProblem = undefined;
    editorRequest = request;
  }

  function addAtPlayhead() {
    const times = proposeSongSectionTimes(trackChoreography.choreography, playhead, maxTime);
    openEditor({ mode: 'add', initialSongSection: { name: '', ...times } });
  }

  function menuItemsFor(songSection: SongSection): ActionMenuItem[] {
    return [
      { label: 'Jump here', onSelect: () => onJump(songSection.start) },
      { label: 'Edit name and times', onSelect: () => openEditor({ mode: 'edit', songSection }) },
      {
        label: 'Set start to current time',
        onSelect: async () => {
          problem = await trackChoreography.editSongSection(songSection.id, {
            start: Math.round(playhead * 10) / 10,
          });
        },
      },
      {
        label: 'Delete',
        isDestructive: true,
        onSelect: async () => {
          problem = await trackChoreography.deleteSongSection(songSection.id);
        },
      },
    ];
  }

  async function save(request: EditorRequest, values: NewSongSection) {
    editorProblem =
      request.mode === 'add'
        ? await trackChoreography.addSongSection(values)
        : await trackChoreography.editSongSection(request.songSection.id, values);
    if (!editorProblem) {
      editorRequest = undefined;
      problem = undefined;
    }
  }
</script>

<section class="song-sections" aria-label="Song sections">
  <ul class="chips">
    {#each songSections as songSection (songSection.id)}
      {@const isCurrent = songSection.id === currentSongSection?.id}
      <li class="chip" class:current={isCurrent}>
        <button
          type="button"
          class="jump"
          aria-label={`${songSection.name}, from ${formatTime(songSection.start)}`}
          aria-current={isCurrent ? 'true' : undefined}
          onclick={() => onJump(songSection.start)}
        >
          {songSection.name}
        </button>
        <ActionMenu label={`Actions for ${songSection.name}`} items={menuItemsFor(songSection)} />
      </li>
    {/each}
    <li>
      <button type="button" class="add" onclick={addAtPlayhead}>+ Add section</button>
    </li>
  </ul>

  {#if problem}
    <p class="problem" role="alert">{problem}</p>
  {/if}
</section>

{#if editorRequest}
  {@const request = editorRequest}
  <SongSectionEditorSheet
    mode={request.mode}
    initialSongSection={request.mode === 'add' ? request.initialSongSection : request.songSection}
    {playhead}
    {maxTime}
    problem={editorProblem}
    onSave={(values) => save(request, values)}
    onClose={() => (editorRequest = undefined)}
  />
{/if}

<style>
  .song-sections {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
  }

  .chips {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
    /* Narrow screens: one row that scrolls sideways. */
    overflow-x: auto;
    scrollbar-width: none;
  }

  .chip {
    flex: none;
    display: flex;
    align-items: center;
    border-radius: 999px;
    background: var(--color-surface-muted);
  }

  .chip.current {
    background: var(--color-accent);
  }

  .chip.current .jump,
  .chip.current :global(.toggle) {
    color: var(--color-accent-text);
  }

  .jump {
    min-height: var(--touch-target-size);
    padding: 0 var(--space-1) 0 var(--space-4);
    border: 0;
    background: transparent;
    color: var(--color-text);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }

  .chip :global(.toggle) {
    width: 2rem;
    border-radius: 999px;
  }

  .add {
    min-height: var(--touch-target-size);
    padding: 0 var(--space-3);
    border: 0;
    background: transparent;
    color: var(--color-accent);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }

  .problem {
    margin: 0;
    color: var(--color-danger);
    font-size: var(--font-size-small);
  }

  /* Wide screens: the chips wrap onto more rows instead of scrolling. */
  @media (min-width: 900px) {
    .chips {
      flex-wrap: wrap;
      overflow-x: visible;
    }
  }
</style>
