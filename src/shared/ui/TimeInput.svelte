<!--
  A time field in seconds, shown and typed as "0:18.3" (or plain seconds), with nudge buttons
  (−1 s, −0.1 s, +0.1 s, +1 s). `value` can be bound. Typing something that isn't a time shows a
  message and keeps the last valid value. The value stays between `min` and `max`.
-->
<script lang="ts">
  import { formatTime } from '../formatTime';
  import { parseTime } from '../parseTime';

  let {
    label,
    value = $bindable(0),
    min = 0,
    max,
  }: { label: string; value?: number; min?: number; max?: number } = $props();

  let text = $state('');
  let isTextInvalid = $state(false);

  // Show the value whenever it changes from outside (or after a nudge).
  $effect(() => {
    text = formatTime(value, 'tenths');
    isTextInvalid = false;
  });

  function clamp(time: number): number {
    const rounded = Math.round(time * 10) / 10;
    return Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min, rounded));
  }

  function nudge(offset: number) {
    value = clamp(value + offset);
  }

  function commitText() {
    const typed = parseTime(text);
    if (typed === undefined) {
      isTextInvalid = true;
      return;
    }
    value = clamp(typed);
    text = formatTime(value, 'tenths');
    isTextInvalid = false;
  }

  // The field's label is part of each button's name, so forms with several time fields stay clear.
  const nudges = $derived([
    { offset: -1, label: '−1 s', accessibleLabel: `${label}: earlier by 1 second` },
    { offset: -0.1, label: '−0.1', accessibleLabel: `${label}: earlier by a tenth of a second` },
    { offset: 0.1, label: '+0.1', accessibleLabel: `${label}: later by a tenth of a second` },
    { offset: 1, label: '+1 s', accessibleLabel: `${label}: later by 1 second` },
  ]);
</script>

<div class="time-input">
  <label>
    <span class="label">{label}</span>
    <input
      type="text"
      inputmode="decimal"
      autocomplete="off"
      bind:value={text}
      aria-invalid={isTextInvalid}
      onblur={commitText}
      onkeydown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          commitText();
        }
      }}
    />
  </label>
  <div class="nudges">
    {#each nudges as item (item.offset)}
      <button type="button" aria-label={item.accessibleLabel} onclick={() => nudge(item.offset)}>
        {item.label}
      </button>
    {/each}
  </div>
  {#if isTextInvalid}
    <p class="problem" role="alert">Enter a time like 1:05.3 or 65.3</p>
  {/if}
</div>

<style>
  .time-input {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  label {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .label {
    font-weight: var(--font-weight-bold);
  }

  input {
    width: 8rem;
    min-height: var(--touch-target-size);
    padding: 0 var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-small);
    background: var(--color-background);
    color: var(--color-text);
    font: inherit;
    font-variant-numeric: tabular-nums;
  }

  input[aria-invalid='true'] {
    border-color: var(--color-danger);
  }

  .nudges {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .nudges button {
    min-width: var(--touch-target-size);
    min-height: var(--touch-target-size);
    padding: 0 var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-small);
    background: var(--color-surface-muted);
    color: var(--color-text);
    font: inherit;
    font-variant-numeric: tabular-nums;
    cursor: pointer;
  }

  .problem {
    margin: 0;
    color: var(--color-danger);
    font-size: var(--font-size-small);
  }
</style>
