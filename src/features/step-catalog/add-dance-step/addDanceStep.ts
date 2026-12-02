import type { DanceStep } from '@/domain/choreography';
import type { DanceStepDetails, DanceStepRepository } from '../data/DanceStepRepository';

/** Adds a new dance step to the catalog. */
export function addDanceStep(
  danceStepRepository: DanceStepRepository,
  details: DanceStepDetails,
): Promise<DanceStep> {
  return danceStepRepository.addDanceStep(details);
}
