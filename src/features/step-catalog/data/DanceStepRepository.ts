import type { DanceStep, DanceStepId, ImageSource } from '@/domain/choreography';
import type { KeyValueStore } from '@/infrastructure/storage';
import { parseListSkippingInvalid } from '@/shared/dataChecks';
import { parseDanceStep } from './parseDanceStep';

const ADDED_DANCE_STEPS_KEY = 'userDanceSteps';
const BUILT_IN_DANCE_STEP_CHANGES_KEY = 'builtInDanceStepChanges';

/** What the user writes for a dance step: everything except its id. */
export interface DanceStepDetails {
  name: string;
  description: string;
  image: ImageSource;
}

/**
 * The step catalog. Built-in dance steps are part of it from the start, as if they had been added
 * first, and work like added dance steps (they can be edited) except that they can't be deleted.
 *
 * Storage: added dance steps under `userDanceSteps`; the user's edits of built-in dance steps
 * under `builtInDanceStepChanges` (the built-in data files themselves never change).
 */
export class DanceStepRepository {
  constructor(
    private readonly store: KeyValueStore,
    private readonly builtInDanceSteps: readonly DanceStep[],
  ) {}

  async listDanceSteps(): Promise<DanceStep[]> {
    const builtInChanges = await this.readBuiltInChanges();
    const builtInDanceSteps = this.builtInDanceSteps.map(
      (danceStep) => builtInChanges.find((changed) => changed.id === danceStep.id) ?? danceStep,
    );
    return [...builtInDanceSteps, ...(await this.readAddedDanceSteps())];
  }

  async findDanceStep(danceStepId: DanceStepId): Promise<DanceStep | undefined> {
    return (await this.listDanceSteps()).find((danceStep) => danceStep.id === danceStepId);
  }

  async addDanceStep(details: DanceStepDetails): Promise<DanceStep> {
    const danceStep: DanceStep = { id: crypto.randomUUID(), ...tidy(details), origin: 'user' };
    await this.writeAddedDanceSteps([...(await this.readAddedDanceSteps()), danceStep]);
    return danceStep;
  }

  async updateDanceStep(
    danceStepId: DanceStepId,
    changes: Partial<DanceStepDetails>,
  ): Promise<void> {
    const change = (danceStep: DanceStep): DanceStep => ({
      ...danceStep,
      ...tidy({ ...danceStep, ...changes }),
    });

    const builtInDanceStep = (await this.listDanceSteps()).find(
      (danceStep) => danceStep.id === danceStepId && danceStep.origin === 'built-in',
    );
    if (builtInDanceStep) {
      const otherChanges = (await this.readBuiltInChanges()).filter(
        (danceStep) => danceStep.id !== danceStepId,
      );
      await this.writeBuiltInChanges([...otherChanges, change(builtInDanceStep)]);
      return;
    }

    const addedDanceSteps = await this.readAddedDanceStepsIncluding(danceStepId);
    await this.writeAddedDanceSteps(
      addedDanceSteps.map((danceStep) =>
        danceStep.id === danceStepId ? change(danceStep) : danceStep,
      ),
    );
  }

  /** Deletes a dance step the user added. Built-in dance steps can't be deleted. */
  async deleteDanceStep(danceStepId: DanceStepId): Promise<void> {
    if (this.isBuiltIn(danceStepId)) throw new Error("Built-in dance steps can't be deleted");

    const addedDanceSteps = await this.readAddedDanceStepsIncluding(danceStepId);
    await this.writeAddedDanceSteps(
      addedDanceSteps.filter((danceStep) => danceStep.id !== danceStepId),
    );
  }

  private isBuiltIn(danceStepId: DanceStepId): boolean {
    return this.builtInDanceSteps.some((danceStep) => danceStep.id === danceStepId);
  }

  private async readAddedDanceSteps(): Promise<DanceStep[]> {
    return parseListSkippingInvalid(
      await this.store.read(ADDED_DANCE_STEPS_KEY),
      (item) => parseDanceStep(item, 'user'),
      'dance step',
    );
  }

  /** Reads the added dance steps, checking that `danceStepId` is one of them. */
  private async readAddedDanceStepsIncluding(danceStepId: DanceStepId): Promise<DanceStep[]> {
    const addedDanceSteps = await this.readAddedDanceSteps();
    if (!addedDanceSteps.some((danceStep) => danceStep.id === danceStepId)) {
      throw new Error(`There is no dance step with id "${danceStepId}"`);
    }
    return addedDanceSteps;
  }

  private async writeAddedDanceSteps(danceSteps: DanceStep[]): Promise<void> {
    await this.store.write(ADDED_DANCE_STEPS_KEY, danceSteps.map(withoutOrigin));
  }

  /** The user's edited copies of built-in dance steps. Broken or unknown entries are ignored. */
  private async readBuiltInChanges(): Promise<DanceStep[]> {
    const changes = parseListSkippingInvalid(
      await this.store.read(BUILT_IN_DANCE_STEP_CHANGES_KEY),
      (item) => parseDanceStep(item, 'built-in'),
      'built-in dance step change',
    );
    return changes.filter((danceStep) => this.isBuiltIn(danceStep.id));
  }

  private async writeBuiltInChanges(danceSteps: DanceStep[]): Promise<void> {
    await this.store.write(BUILT_IN_DANCE_STEP_CHANGES_KEY, danceSteps.map(withoutOrigin));
  }
}

/** The origin isn't stored: the storage key says where a dance step came from. */
function withoutOrigin({ id, name, description, image }: DanceStep) {
  return { id, name, description, image };
}

function tidy(details: DanceStepDetails): DanceStepDetails {
  const name = details.name.trim();
  if (name === '') throw new Error('A dance step needs a name');
  return { name, description: details.description.trim(), image: details.image };
}
