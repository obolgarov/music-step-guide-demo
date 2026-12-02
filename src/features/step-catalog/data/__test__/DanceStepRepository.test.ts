import { beforeEach, describe, expect, it } from 'vitest';
import type { DanceStep } from '@/domain/choreography';
import { InMemoryKeyValueStore } from '@/infrastructure/storage';
import { DanceStepRepository } from '../DanceStepRepository';

const builtInStep: DanceStep = {
  id: 'step-touch',
  name: 'Step Touch',
  description: 'Step and touch.',
  image: { kind: 'url', url: 'built-in/step-images/step-touch.svg' },
  origin: 'built-in',
};

const newStep = {
  name: ' Spin ',
  description: ' Turn around. ',
  image: { kind: 'url' as const, url: 'https://example.com/spin.png' },
};

describe('DanceStepRepository', () => {
  let store: InMemoryKeyValueStore;
  let repository: DanceStepRepository;

  beforeEach(() => {
    store = new InMemoryKeyValueStore();
    repository = new DanceStepRepository(store, [builtInStep]);
  });

  it('adds a dance step with tidied text, listed after the built-in steps', async () => {
    const added = await repository.addDanceStep(newStep);

    expect(added).toMatchObject({ name: 'Spin', description: 'Turn around.', origin: 'user' });
    expect(await repository.listDanceSteps()).toEqual([builtInStep, added]);
    expect(await new DanceStepRepository(store, []).findDanceStep(added.id)).toEqual(added);
  });

  it('updates an added dance step', async () => {
    const added = await repository.addDanceStep(newStep);

    await repository.updateDanceStep(added.id, { name: 'Fast spin' });

    expect(await repository.findDanceStep(added.id)).toMatchObject({
      name: 'Fast spin',
      description: 'Turn around.',
    });
  });

  it('deletes an added dance step', async () => {
    const added = await repository.addDanceStep(newStep);
    await repository.deleteDanceStep(added.id);
    expect(await repository.findDanceStep(added.id)).toBeUndefined();
  });

  it('edits a built-in dance step, keeping its place and remembering the change', async () => {
    await repository.updateDanceStep(builtInStep.id, { name: ' Tap ' });
    await repository.updateDanceStep(builtInStep.id, { description: 'Tap the floor.' });

    const expected = { ...builtInStep, name: 'Tap', description: 'Tap the floor.' };
    expect(await repository.listDanceSteps()).toEqual([expected]);
    expect(await new DanceStepRepository(store, [builtInStep]).listDanceSteps()).toEqual([
      expected,
    ]);
  });

  it('ignores stored changes for dance steps that are no longer built in', async () => {
    await repository.updateDanceStep(builtInStep.id, { name: 'Tap' });
    expect(await new DanceStepRepository(store, []).listDanceSteps()).toEqual([]);
  });

  it("refuses to delete built-in dance steps, or to change ones that don't exist", async () => {
    await expect(repository.deleteDanceStep(builtInStep.id)).rejects.toThrow(
      "Built-in dance steps can't be deleted",
    );
    await expect(repository.updateDanceStep('missing', { name: 'X' })).rejects.toThrow();
  });

  it('requires a name', async () => {
    await expect(repository.addDanceStep({ ...newStep, name: ' ' })).rejects.toThrow(
      'A dance step needs a name',
    );
  });
});
