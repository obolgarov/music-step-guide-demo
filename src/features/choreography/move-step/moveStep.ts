import type { Choreography, PlacementId, StepTime } from '@/domain/choreography';
import type { ChoreographyRepository } from '../data/ChoreographyRepository';

/** Moves a step to a new time (e.g. the playhead: "Move to current time") and saves. */
export async function moveStep(
  choreographyRepository: ChoreographyRepository,
  choreography: Choreography,
  placementId: PlacementId,
  time: StepTime,
): Promise<Choreography> {
  const updated = choreography.updateStep(placementId, { at: time });
  await choreographyRepository.saveChoreography(updated);
  return updated;
}
