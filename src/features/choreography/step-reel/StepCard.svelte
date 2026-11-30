<!--
  One step placement in the step reel: the dance step's image and name, with its start time in
  small text under the name. An unnamed step shows its time as the title instead, with a quiet
  placeholder where the image would be. The active card is larger and shows the description;
  the next card shows a countdown. Pressing a card jumps to its step.
-->
<script lang="ts">
  import type { DanceStep, StepPlacement } from '@/domain/choreography';
  import { formatTime } from '@/shared/formatTime';
  import type { StepCardState } from './stepReelItems';

  let {
    step,
    danceStep,
    cardState,
    secondsUntilStart,
    onJump,
  }: {
    step: StepPlacement;
    /** Missing for an unnamed step. */
    danceStep: DanceStep | undefined;
    cardState: StepCardState;
    /** For the next step: whole seconds until it starts. */
    secondsUntilStart?: number;
    onJump: () => void;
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
  const accessibleName = $derived(
    `${danceStep?.name ?? 'Unnamed step'} at ${time}${cardState === 'active' ? ', now' : ''}`,
  );
</script>

<button
  type="button"
  class="step-card {cardState}"
  data-step-id={step.id}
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
    <span class="title-row">
      <span class="title">{danceStep?.name ?? time}</span>
      {#if cardState === 'active'}<span class="now">Now</span>{/if}
    </span>
    {#if timeLine}<span class="time">{timeLine}</span>{/if}
    {#if cardState === 'active' && danceStep?.description}
      <span class="description">{danceStep.description}</span>
    {/if}
    {#if step.note && (cardState === 'active' || !danceStep)}
      <span class="note">{step.note}</span>
    {/if}
  </span>
</button>

<style>
  .step-card {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    width: 100%;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-medium);
    background: var(--color-surface);
    color: var(--color-text);
    font: inherit;
    text-align: left;
    cursor: pointer;
    transition:
      opacity 0.2s,
      border-color 0.2s;
  }

  .step-card:hover {
    border-color: var(--color-accent);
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

  .title-row {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  /* The title is the dance step's name, or the time for an unnamed step: same font either way. */
  .title {
    font-weight: var(--font-weight-bold);
    font-variant-numeric: tabular-nums;
  }

  .active .title {
    font-size: var(--font-size-title);
  }

  .now {
    padding: 0 var(--space-2);
    border-radius: var(--radius-small);
    background: var(--color-accent);
    color: var(--color-accent-text);
    font-size: var(--font-size-small);
    font-weight: var(--font-weight-bold);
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
