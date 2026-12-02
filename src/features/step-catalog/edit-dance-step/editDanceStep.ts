import type { DanceStepId } from '@/domain/choreography';
import type { DanceStepDetails, DanceStepRepository } from '../data/DanceStepRepository';

/** Changes the name, description or image of any dance step in the catalog. */
export function editDanceStep(
  danceStepRepository: DanceStepRepository,
  danceStepId: DanceStepId,
  changes: Partial<DanceStepDetails>,
): Promise<void> {
  return danceStepRepository.updateDanceStep(danceStepId, changes);
}
