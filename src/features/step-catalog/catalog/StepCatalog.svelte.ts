import type { DanceStep, DanceStepId } from '@/domain/choreography';
import { addDanceStep } from '../add-dance-step/addDanceStep';
import type { DanceStepDetails } from '../data/DanceStepRepository';
import {
  deleteDanceStep,
  findDanceStepUsage,
  type DanceStepUsage,
} from '../delete-dance-step/deleteDanceStep';
import type { StepCatalogDependencies } from '../dependencies';
import { editDanceStep } from '../edit-dance-step/editDanceStep';

/** The step catalog as reactive state for the views: search, and the user's changes. */
export class StepCatalog {
  danceSteps: DanceStep[] = $state([]);
  isLoaded = $state(false);
  search = $state('');

  readonly matchingDanceSteps = $derived.by(() => {
    const words = this.search.trim().toLowerCase();
    return this.danceSteps.filter((danceStep) =>
      `${danceStep.name} ${danceStep.description}`.toLowerCase().includes(words),
    );
  });
  constructor(private readonly dependencies: StepCatalogDependencies) {}

  async load(): Promise<void> {
    this.danceSteps = await this.dependencies.danceStepRepository.listDanceSteps();
    this.isLoaded = true;
  }

  async addDanceStep(details: DanceStepDetails): Promise<void> {
    await addDanceStep(this.dependencies.danceStepRepository, details);
    await this.load();
  }

  async editDanceStep(danceStepId: DanceStepId, changes: DanceStepDetails): Promise<void> {
    await editDanceStep(this.dependencies.danceStepRepository, danceStepId, changes);
    await this.load();
  }

  findUsage(danceStepId: DanceStepId): Promise<DanceStepUsage[]> {
    return findDanceStepUsage(this.dependencies, danceStepId);
  }

  async deleteDanceStep(danceStepId: DanceStepId): Promise<void> {
    await deleteDanceStep(this.dependencies, danceStepId);
    await this.load();
  }
}
