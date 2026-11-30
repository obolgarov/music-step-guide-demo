<!--
  One step placement in the step reel: the dance step's image and name, with its start time in
  small text under the name. An unnamed step shows its time as the title instead, with a quiet
  placeholder where the image would be. The active card is larger, highlighted, and shows the description;
  the next card shows a countdown. Pressing a card jumps to its step; its "⋯" menu (when given)
  holds the editing actions.
-->
<script lang="ts">
  import type { DanceStep, StepPlacement } from '@/domain/choreography';
  import { formatTime } from '@/shared/formatTime';
  import { ActionMenu, type ActionMenuItem } from '@/shared/ui';
  import type { StepCardState } from './stepReelItems';

  let {
    step,
    danceStep,
    cardState,
    secondsUntilStart,
    onJump,
    menuItems,
  }: {
    step: StepPlacement;
    /** Missing for an unnamed step. */
    danceStep: DanceStep | undefined;
    cardState: StepCardState;
    /** For the next step: whole seconds until it starts. */
    secondsUntilStart?: number;
    onJump: () => void;
    /** The editing actions for this step, shown in its "⋯" menu. */
    menuItems?: readonly ActionMenuItem[];
  } = $props();

  let hasImageFailed = $state(false);

  const time = $derived(formatTime(step.at));
  /** Under the title: the time (unless it's already the title) and, for the next step, a countdown. */
  const timeLine = $derived(
    [
      danceStep ? time : undefined,
      secondsUntilStart === undefined ? undefined : `in ${secondsUntilStart}s`,
    ]
      .filter(Boolean)
      .join(' · '),
  );
  const stepName = $derived(`${danceStep?.name ?? 'Unnamed step'} at ${time}`);
  const accessibleName = $derived(`${stepName}${cardState === 'active' ? ', now' : ''}`);
</script>

<div class="step-card {cardState}" data-step-id={step.id}>
  <button
    type="button"
    class="jump"
    aria-label={accessibleName}
    aria-current={cardState === 'active' ? 'step' : undefined}
    onclick={onJump}
  >
    <span class="image" aria-hidden="true">
      {#if danceStep && !hasImageFailed}
        <img
          src={danceStep.image.url}
          alt=""
          loading="lazy"
          onerror={() => (hasImageFailed = true)}
        />
      {:else if danceStep}
        <span class="image-fallback">{danceStep.name}</span>
      {:else}
        <span class="unnamed-placeholder">◇</span>
      {/if}
    </span>

    <span class="text">
      <span class="title">{danceStep?.name ?? time}</span>
      {#if timeLine}<span class="time">{timeLine}</span>{/if}
      {#if cardState === 'active' && danceStep?.description}
        <span class="description">{danceStep.description}</span>
      {/if}
      {#if step.note && (cardState === 'active' || !danceStep)}
        <span class="note">{step.note}</span>
      {/if}
    </span>
  </button>
  {#if menuItems}
    <div class="menu">
      <ActionMenu label={`Actions for ${stepName}`} items={menuItems} />
    </div>
  {/if}
</div>

<style>
  .step-card {
    display: flex;
    align-items: flex-start;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-medium);
    background: var(--color-surface);
    transition:
      opacity 0.2s,
      border-color 0.2s;
  }

  .step-card:hover {
    border-color: var(--color-accent);
  }

  .jump {
    flex: 1;
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    min-width: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--color-text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .menu {
    flex: none;
  }

  .past {
    opacity: 0.55;
  }

  .active {
    padding: var(--space-3);
    border: 2px solid var(--color-accent);
    box-shadow: 0 4px 16px rgb(0 0 0 / 0.08);
  }

  /* Fixed image sizes per state, so the reel doesn't jump around while scrolling. */
  .image {
    flex: none;
    display: grid;
    place-items: center;
    width: 4rem;
    height: 4rem;
    overflow: hidden;
    border-radius: var(--radius-small);
    background: var(--color-surface-muted);
  }

  .past .image {
    width: 3rem;
    height: 3rem;
  }

  .active .image {
    width: 7rem;
    height: 7rem;
  }

  .image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .image-fallback {
    padding: var(--space-1);
    font-size: var(--font-size-small);
    text-align: center;
    color: var(--color-text-muted);
  }

  .unnamed-placeholder {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    border: 2px dashed var(--color-border);
    border-radius: var(--radius-small);
    color: var(--color-text-muted);
  }

  .text {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
    padding-top: var(--space-1);
  }

  /* The title is the dance step's name, or the time for an unnamed step: same font either way. */
  .title {
    font-weight: var(--font-weight-bold);
    font-variant-numeric: tabular-nums;
  }

  .active .title {
    font-size: var(--font-size-title);
  }

  .time {
    color: var(--color-text-muted);
    font-size: var(--font-size-small);
    font-variant-numeric: tabular-nums;
  }

  .description,
  .note {
    font-size: var(--font-size-small);
  }

  .note {
    color: var(--color-text-muted);
    font-style: italic;
  }
</style>
