import { beforeEach, describe, expect, it } from 'vitest';
import type { DanceStep, DanceStepId } from '@/domain/catalog';
import { InMemoryKeyValueStore } from '@/infrastructure/storage';
import { DanceStepRepository } from '../DanceStepRepository';

const builtInStep: DanceStep = {
  id: 'step-touch' as DanceStepId,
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

  it('adds a user dance step with tidied text, listed after the built-in steps', async () => {
    const added = await repository.addUserDanceStep(newStep);

    expect(added).toMatchObject({ name: 'Spin', description: 'Turn around.', origin: 'user' });
    expect(await repository.listDanceSteps()).toEqual([builtInStep, added]);
    expect(await new DanceStepRepository(store, []).findDanceStep(added.id)).toEqual(added);
  });

  it('updates a user dance step', async () => {
    const added = await repository.addUserDanceStep(newStep);

    await repository.updateUserDanceStep(added.id, { name: 'Fast spin' });

    expect(await repository.findDanceStep(added.id)).toMatchObject({
      name: 'Fast spin',
      description: 'Turn around.',
    });
  });

  it('removes a user dance step', async () => {
    const added = await repository.addUserDanceStep(newStep);
    await repository.removeUserDanceStep(added.id);
    expect(await repository.findDanceStep(added.id)).toBeUndefined();
  });

  it('refuses to change built-in dance steps', async () => {
    await expect(repository.updateUserDanceStep(builtInStep.id, { name: 'X' })).rejects.toThrow();
    await expect(repository.removeUserDanceStep(builtInStep.id)).rejects.toThrow();
  });

  it('requires a name', async () => {
    await expect(repository.addUserDanceStep({ ...newStep, name: ' ' })).rejects.toThrow(
      'A dance step needs a name',
    );
  });
});
