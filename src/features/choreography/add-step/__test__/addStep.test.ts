import { describe, expect, it } from 'vitest';
import { Choreography } from '@/domain/choreography';
import { InMemoryKeyValueStore } from '@/infrastructure/storage';
import { ChoreographyRepository } from '../../data/ChoreographyRepository';
import { addStep, timeForStepAfter } from '../addStep';

describe('addStep', () => {
  it('adds the step and saves the choreography', async () => {
    const repository = new ChoreographyRepository(new InMemoryKeyValueStore(), []);

    const updated = await addStep(repository, Choreography.empty('track'), { at: 3 });

    expect(updated.steps.map((step) => step.at)).toEqual([3]);
    expect((await repository.getChoreography('track')).toData()).toEqual(updated.toData());
  });
});

describe('timeForStepAfter', () => {
  const choreography = Choreography.empty('track').addStep({ at: 4 }).addStep({ at: 9 });

  it('is halfway to the next step', () => {
    expect(timeForStepAfter(choreography, choreography.steps[0]!)).toBe(6.5);
  });

  it('is 2 seconds later after the last step', () => {
    expect(timeForStepAfter(choreography, choreography.steps[1]!)).toBe(11);
  });
});
