import { describe, expect, it } from 'vitest';
import { Choreography } from '@/domain/choreography';
import { secondsUntil, stepReelItems } from '../stepReelItems';

const choreography = Choreography.empty('track')
  .addSongSection({ name: 'Intro', start: 0, end: 10 })
  .addSongSection({ name: 'Verse', start: 10, end: 30 })
  .addStep({ at: 2, danceStepId: 'a' })
  .addStep({ at: 6, danceStepId: 'b' })
  .addStep({ at: 10, danceStepId: 'c' })
  .addStep({ at: 14 });

function describeItems(playhead: number): string[] {
  return stepReelItems(choreography, playhead).map((item) =>
    item.kind === 'song-section' ? `— ${item.songSection.name}` : `${item.step.at} ${item.state}`,
  );
}

describe('stepReelItems', () => {
  it('lists steps in time order with a divider where each song section starts', () => {
    expect(describeItems(7)).toEqual([
      '— Intro',
      '2 past',
      '6 active',
      '— Verse', // starts at the same time as the step at 10, so it comes first
      '10 next',
      '14 upcoming',
    ]);
  });

  it('has no active step before the first step; the first step is next', () => {
    expect(describeItems(0)).toEqual([
      '— Intro',
      '2 next',
      '6 upcoming',
      '— Verse',
      '10 upcoming',
      '14 upcoming',
    ]);
  });

  it('keeps the last step active after it, with no next step', () => {
    expect(describeItems(100).slice(-2)).toEqual(['10 past', '14 active']);
  });

  it('is empty for an empty choreography', () => {
    expect(stepReelItems(Choreography.empty('track'), 5)).toEqual([]);
  });
});

describe('secondsUntil', () => {
  it('rounds up to whole seconds and never goes below zero', () => {
    const step = choreography.steps[2]!; // at 10
    expect(secondsUntil(step, 7)).toBe(3);
    expect(secondsUntil(step, 6.1)).toBe(4);
    expect(secondsUntil(step, 10)).toBe(0);
  });
});
