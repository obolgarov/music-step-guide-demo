import { beforeEach, describe, expect, it } from 'vitest';
import { Choreography, type DanceStep } from '@/domain/choreography';
import type { Track } from '@/domain/media';
import { ChoreographyRepository } from '@/features/choreography';
import { InMemoryKeyValueStore } from '@/infrastructure/storage';
import { DanceStepRepository } from '../../data/DanceStepRepository';
import type { StepCatalogDependencies } from '../../dependencies';
import { deleteDanceStep, findDanceStepUsage } from '../deleteDanceStep';

const tracks: Track[] = [
  { id: 'a', title: 'Song A', source: { kind: 'youtube', videoId: 'x' }, origin: 'built-in' },
  { id: 'b', title: 'Song B', source: { kind: 'youtube', videoId: 'y' }, origin: 'user' },
  { id: 'c', title: 'Song C', source: { kind: 'youtube', videoId: 'z' }, origin: 'user' },
];

const builtInStep: DanceStep = {
  id: 'other',
  name: 'Other',
  description: '',
  image: { kind: 'url', url: 'built-in/step-images/other.svg' },
  origin: 'built-in',
};

describe('deleting a dance step', () => {
  let dependencies: StepCatalogDependencies;
  let spin: DanceStep;

  beforeEach(async () => {
    const store = new InMemoryKeyValueStore();
    dependencies = {
      danceStepRepository: new DanceStepRepository(store, [builtInStep]),
      choreographyRepository: new ChoreographyRepository(store, []),
      trackLister: { listTracks: async () => tracks },
    };
    spin = await dependencies.danceStepRepository.addDanceStep({
      name: 'Spin',
      description: '',
      image: { kind: 'url', url: 'https://example.com/spin.png' },
    });
    await dependencies.choreographyRepository.saveChoreography(
      Choreography.empty('a')
        .addStep({ at: 1, danceStepId: spin.id })
        .addStep({ at: 2, danceStepId: spin.id, note: 'fast' })
        .addStep({ at: 3, danceStepId: 'other' }),
    );
    await dependencies.choreographyRepository.saveChoreography(
      Choreography.empty('b').addStep({ at: 5, danceStepId: spin.id }),
    );
  });

  it('finds the tracks that use it, and how often', async () => {
    expect(await findDanceStepUsage(dependencies, spin.id)).toEqual([
      { trackId: 'a', trackTitle: 'Song A', stepCount: 2 },
      { trackId: 'b', trackTitle: 'Song B', stepCount: 1 },
    ]);
  });

  it('removes it from the catalog and keeps its placements as unnamed steps', async () => {
    await deleteDanceStep(dependencies, spin.id);

    expect(await dependencies.danceStepRepository.findDanceStep(spin.id)).toBeUndefined();
    const songA = await dependencies.choreographyRepository.getChoreography('a');
    expect(songA.steps.map((step) => [step.at, step.danceStepId, step.note])).toEqual([
      [1, undefined, undefined],
      [2, undefined, 'fast'],
      [3, 'other', undefined],
    ]);
    expect(await findDanceStepUsage(dependencies, spin.id)).toEqual([]);
  });

  it('refuses to delete a built-in dance step, leaving its placements alone', async () => {
    await expect(deleteDanceStep(dependencies, builtInStep.id)).rejects.toThrow(
      "Built-in dance steps can't be deleted",
    );

    const songA = await dependencies.choreographyRepository.getChoreography('a');
    expect(songA.countStepsUsing(builtInStep.id)).toBe(1);
  });
});
