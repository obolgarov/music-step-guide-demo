import { defineDependencies } from '@/shared/defineDependencies';
import type { DanceStepRepository } from './data/DanceStepRepository';

/** What the step catalog feature needs from the outside. Provided by the app's composition root. */
export interface StepCatalogDependencies {
  danceStepRepository: DanceStepRepository;
}

export const stepCatalogDependencies = defineDependencies<StepCatalogDependencies>('step catalog');
