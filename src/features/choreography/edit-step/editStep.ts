import type { Choreography, PlacementId, StepChanges } from '@/domain/choreography';
import type { ChoreographyRepository } from '../data/ChoreographyRepository';

/**
 * Changes a step's time, dance step or note, and saves the choreography.
 * `danceStepId: undefined` makes it an unnamed step.
 */
export async function editStep(
  choreographyRepository: ChoreographyRepository,
  choreography: Choreography,
  placementId: PlacementId,
  changes: StepChanges,
): Promise<Choreography> {
  const updated = choreography.updateStep(placementId, changes);
  await choreographyRepository.saveChoreography(updated);
  return updated;
}
