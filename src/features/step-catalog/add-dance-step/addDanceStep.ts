import type { DanceStep } from '@/domain/choreography';
import type { DanceStepRepository, NewUserDanceStep } from '../data/DanceStepRepository';

/** Adds the user's own dance step to the catalog. */
export function addDanceStep(
  danceStepRepository: DanceStepRepository,
  newDanceStep: NewUserDanceStep,
): Promise<DanceStep> {
  return danceStepRepository.addUserDanceStep(newDanceStep);
}
