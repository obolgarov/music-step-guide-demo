import type { DanceStep, DanceStepId, ImageSource } from '@/domain/catalog';
import { createId } from '@/domain/shared';
import type { KeyValueStore } from '@/infrastructure/storage';
import { parseDanceStep, parseListSkippingInvalid } from './parseData';

const USER_DANCE_STEPS_KEY = 'userDanceSteps';

export interface NewUserDanceStep {
  name: string;
  description: string;
  image: ImageSource;
}

/** The step catalog: built-in dance steps (read-only) followed by the ones the user added. */
export class DanceStepRepository {
  constructor(
    private readonly store: KeyValueStore,
    private readonly builtInDanceSteps: readonly DanceStep[],
  ) {}

  async listDanceSteps(): Promise<DanceStep[]> {
    return [...this.builtInDanceSteps, ...(await this.readUserDanceSteps())];
  }

  async findDanceStep(danceStepId: DanceStepId): Promise<DanceStep | undefined> {
    return (await this.listDanceSteps()).find((danceStep) => danceStep.id === danceStepId);
  }

  async addUserDanceStep(newDanceStep: NewUserDanceStep): Promise<DanceStep> {
    const danceStep: DanceStep = {
      id: createId<DanceStepId>(),
      ...tidy(newDanceStep),
      origin: 'user',
    };
    await this.writeUserDanceSteps([...(await this.readUserDanceSteps()), danceStep]);
    return danceStep;
  }

  async updateUserDanceStep(
    danceStepId: DanceStepId,
    changes: Partial<NewUserDanceStep>,
  ): Promise<void> {
    const userDanceSteps = await this.readUserDanceStepsIncluding(danceStepId);
    await this.writeUserDanceSteps(
      userDanceSteps.map((danceStep) =>
        danceStep.id === danceStepId
          ? { ...danceStep, ...tidy({ ...danceStep, ...changes }) }
          : danceStep,
      ),
    );
  }

  async removeUserDanceStep(danceStepId: DanceStepId): Promise<void> {
    const userDanceSteps = await this.readUserDanceStepsIncluding(danceStepId);
    await this.writeUserDanceSteps(
      userDanceSteps.filter((danceStep) => danceStep.id !== danceStepId),
    );
  }

  private async readUserDanceSteps(): Promise<DanceStep[]> {
    return parseListSkippingInvalid(
      await this.store.read(USER_DANCE_STEPS_KEY),
      (item) => parseDanceStep(item, 'user'),
      'dance step',
    );
  }

  /** Reads the user's dance steps, checking that `danceStepId` is one of them (built-in steps can't change). */
  private async readUserDanceStepsIncluding(danceStepId: DanceStepId): Promise<DanceStep[]> {
    const userDanceSteps = await this.readUserDanceSteps();
    if (!userDanceSteps.some((danceStep) => danceStep.id === danceStepId)) {
      throw new Error(`"${danceStepId}" is not a user dance step, so it can't be changed`);
    }
    return userDanceSteps;
  }

  private async writeUserDanceSteps(danceSteps: DanceStep[]): Promise<void> {
    // The origin isn't stored: everything under this key is a user dance step.
    const storedDanceSteps = danceSteps.map(({ id, name, description, image }) => ({
      id,
      name,
      description,
      image,
    }));
    await this.store.write(USER_DANCE_STEPS_KEY, storedDanceSteps);
  }
}

function tidy(danceStep: NewUserDanceStep): NewUserDanceStep {
  const name = danceStep.name.trim();
  if (name === '') throw new Error('A dance step needs a name');
  return { name, description: danceStep.description.trim(), image: danceStep.image };
}
