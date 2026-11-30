<!--
  The step reel: every step placement as a card, in time order, with song section dividers.
  While following, it keeps the active card in view as the playhead moves. Scrolling the reel
  yourself stops following (so you can browse), and "Back to current step" starts it again.
  Pressing a card asks to jump to that step. When editing actions are given, the header offers
  "Add step at <playhead>" and each card's "⋯" menu offers the step's actions.
-->

<script module lang="ts">
  import type { StepPlacement } from '@/domain/choreography';

  /** The editing actions the reel offers; StepsPanel provides them. */
  export interface StepReelActions {
    addStepAtPlayhead: () => void;
    editStep: (step: StepPlacement) => void;
    moveStepToPlayhead: (step: StepPlacement) => void;
    addStepAfter: (step: StepPlacement) => void;
    deleteStep: (step: StepPlacement) => void;
  }
</script>

<script lang="ts">
  import { untrack } from 'svelte';
  import type { Choreography, DanceStep, StepTime } from '@/domain/choreography';
  import { formatTime } from '@/shared/formatTime';
  import type { ActionMenuItem } from '@/shared/ui';
  import StepCard from './StepCard.svelte';
  import { secondsUntil, stepReelItems } from './stepReelItems';

  let {
    choreography,
    danceSteps,
    playhead,
    onJump,
    actions,
  }: {
    choreography: Choreography;
    danceSteps: readonly DanceStep[];
    /** The current playback position, in choreography time. */
    playhead: StepTime;
    onJump: (time: StepTime) => void;
    /** Leave out for a read-only reel. */
    actions?: StepReelActions;
  } = $props();

  const danceStepsById = $derived(
    new Map(danceSteps.map((danceStep) => [danceStep.id, danceStep])),
  );
  const items = $derived(stepReelItems(choreography, playhead));
  const activeStep = $derived(choreography.activeStepAt(playhead));
  const nextStep = $derived(choreography.nextStepAfter(playhead));
  const currentStep = $derived(activeStep ?? nextStep);

  const activeStepAnnouncement = $derived.by(() => {
    if (!activeStep) return '';
    const danceStep = activeStep.danceStepId
      ? danceStepsById.get(activeStep.danceStepId)
      : undefined;
    return danceStep
      ? `Now: ${danceStep.name}`
      : `Now: unnamed step at ${formatTime(activeStep.at)}`;
  });

  let isFollowing = $state(true);
  let reelList: HTMLOListElement | undefined = $state();

  // Keep the current card in view while following.
  $effect(() => {
    const stepId = currentStep?.id;
    if (!stepId || !isFollowing) return;
    untrack(() => scrollToStep(stepId));
  });

  function scrollToStep(stepId: string) {
    const card = [...(reelList?.querySelectorAll<HTMLElement>('[data-step-id]') ?? [])].find(
      (element) => element.dataset.stepId === stepId,
    );
    if (card) scrollCardIntoView(card);
  }

  /**
   * When the reel scrolls inside its own column (wide screens), scroll only that column and keep
   * the card in its upper third, so more upcoming steps than past steps are visible. Otherwise
   * (narrow screens, where the page scrolls under the pinned player) centre the card on the page.
   */
  function scrollCardIntoView(card: HTMLElement) {
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';
    const column = scrollingAncestorOf(card);

    if (column) {
      const cardTop =
        card.getBoundingClientRect().top - column.getBoundingClientRect().top + column.scrollTop;
      column.scrollTo({ top: cardTop - column.clientHeight / 3, behavior });
    } else {
      card.scrollIntoView?.({ block: 'center', behavior });
    }
  }

  function scrollingAncestorOf(element: HTMLElement): HTMLElement | undefined {
    for (let ancestor = element.parentElement; ancestor; ancestor = ancestor.parentElement) {
      const { overflowY } = getComputedStyle(ancestor);
      const canScroll = overflowY === 'auto' || overflowY === 'scroll';
      if (canScroll && ancestor.scrollHeight > ancestor.clientHeight) return ancestor;
    }
    return undefined;
  }

  function stopFollowing() {
    isFollowing = false;
  }

  function followAgain() {
    isFollowing = true;
    if (currentStep) scrollToStep(currentStep.id);
  }

  function jumpTo(time: StepTime) {
    isFollowing = true;
    onJump(time);
  }

  function menuItemsFor(step: StepPlacement): ActionMenuItem[] | undefined {
    if (!actions) return undefined;
    const editing = actions;
    return [
      { label: 'Jump here', onSelect: () => jumpTo(step.at) },
      { label: 'Edit this step', onSelect: () => editing.editStep(step) },
      { label: 'Move to current time', onSelect: () => editing.moveStepToPlayhead(step) },
      { label: 'Add step after', onSelect: () => editing.addStepAfter(step) },
      { label: 'Delete', onSelect: () => editing.deleteStep(step), isDestructive: true },
    ];
  }
</script>

<section class="step-reel" aria-label="Steps" onwheel={stopFollowing} ontouchmove={stopFollowing}>
  <div class="reel-header">
    <h2>Steps</h2>
    {#if actions}
      <button type="button" class="add-step" onclick={actions.addStepAtPlayhead}>
        + Add step at {formatTime(playhead)}
      </button>
    {/if}
  </div>

  {#if choreography.steps.length === 0}
    <p class="empty">
      No steps in this track yet.{#if actions}
        Play the track and add a step where it starts.{/if}
    </p>
  {:else}
    <ol class="reel" bind:this={reelList}>
      {#each items as item (item.kind === 'step' ? item.step.id : `section-${item.songSection.id}`)}
        {#if item.kind === 'song-section'}
          <li class="song-section-divider" aria-label={`Song section: ${item.songSection.name}`}>
            <span>{item.songSection.name}</span>
          </li>
        {:else}
          <li>
            <StepCard
              step={item.step}
              danceStep={item.step.danceStepId
                ? danceStepsById.get(item.step.danceStepId)
                : undefined}
              cardState={item.state}
              secondsUntilStart={item.state === 'next'
                ? secondsUntil(item.step, playhead)
                : undefined}
              onJump={() => jumpTo(item.step.at)}
              menuItems={menuItemsFor(item.step)}
            />
          </li>
        {/if}
      {/each}
    </ol>
  {/if}

  {#if !isFollowing && currentStep}
    <div class="back-to-current">
      <button type="button" onclick={followAgain}>Back to current step</button>
    </div>
  {/if}

  <p class="visually-hidden" aria-live="polite">{activeStepAnnouncement}</p>
</section>

<style>
  .step-reel {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  /*
   * The header (with "+ Add step") stays in view while scrolling: at the top of the reel's own
   * column, or under whatever the page pins above it (--pinned-height, set by the track page).
   */
  .reel-header {
    position: sticky;
    top: var(--pinned-height, 0px);
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--space-2);
    padding: var(--space-2) 0;
    background: var(--color-background);
  }

  h2 {
    font-size: var(--font-size-title);
  }

  .add-step {
    min-height: var(--touch-target-size);
    padding: 0 var(--space-3);
    border: 1px solid var(--color-accent);
    border-radius: var(--radius-small);
    background: transparent;
    color: var(--color-accent);
    font: inherit;
    font-weight: var(--font-weight-bold);
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }

  .add-step:hover {
    background: var(--color-surface-muted);
  }

  .empty {
    margin: 0;
    color: var(--color-text-muted);
  }

  .reel {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .song-section-divider {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-top: var(--space-2);
    color: var(--color-text-muted);
    font-size: var(--font-size-small);
    font-weight: var(--font-weight-bold);
  }

  .song-section-divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--color-border);
  }

  .back-to-current {
    position: sticky;
    bottom: var(--space-3);
    display: flex;
    justify-content: center;
  }

  .back-to-current button {
    min-height: var(--touch-target-size);
    padding: 0 var(--space-4);
    border: 0;
    border-radius: 999px;
    background: var(--color-accent);
    color: var(--color-accent-text);
    font: inherit;
    font-weight: var(--font-weight-bold);
    box-shadow: 0 4px 16px rgb(0 0 0 / 0.2);
    cursor: pointer;
  }
</style>
