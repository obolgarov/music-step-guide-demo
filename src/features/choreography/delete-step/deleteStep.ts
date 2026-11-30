import type { Choreography, PlacementId } from '@/domain/choreography';
import type { ChoreographyRepository } from '../data/ChoreographyRepository';

/** Removes a step from the track and saves the choreography. */
export async function deleteStep(
  choreographyRepository: ChoreographyRepository,
  choreography: Choreography,
  placementId: PlacementId,
): Promise<Choreography> {
  const updated = choreography.removeStep(placementId);
  await choreographyRepository.saveChoreography(updated);
  return updated;
}
