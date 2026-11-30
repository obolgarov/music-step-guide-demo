import { describe, expect, it } from 'vitest';
import { Choreography } from '@/domain/choreography';
import { InMemoryKeyValueStore } from '@/infrastructure/storage';
import { ChoreographyRepository } from '../../data/ChoreographyRepository';
import { resetChoreography } from '../resetChoreography';

describe('resetChoreography', () => {
  it("brings back a built-in track's default choreography", async () => {
    const defaultChoreography = Choreography.empty('built-in').addStep({ at: 2 });
    const repository = new ChoreographyRepository(new InMemoryKeyValueStore(), [
      defaultChoreography.toData(),
    ]);
    await repository.saveChoreography(defaultChoreography.addStep({ at: 8 }));

    const restored = await resetChoreography(repository, 'built-in');

    expect(restored.toData()).toEqual(defaultChoreography.toData());
    expect(await repository.hasOverride('built-in')).toBe(false);
  });
});
