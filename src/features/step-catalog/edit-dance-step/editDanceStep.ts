import type { DanceStepId } from '@/domain/choreography';
import type { DanceStepRepository, NewUserDanceStep } from '../data/DanceStepRepository';

/** Changes the name, description or image of one of the user's dance steps. */
export function editDanceStep(
  danceStepRepository: DanceStepRepository,
  danceStepId: DanceStepId,
  changes: Partial<NewUserDanceStep>,
): Promise<void> {
  return danceStepRepository.updateUserDanceStep(danceStepId, changes);
}
