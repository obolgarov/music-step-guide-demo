import type { Choreography, TrackId } from '@/domain/choreography';
import type { ChoreographyRepository } from '../data/ChoreographyRepository';

/** Throws away the user's changes to a built-in track's choreography, bringing back the default. */
export async function resetChoreography(
  choreographyRepository: ChoreographyRepository,
  trackId: TrackId,
): Promise<Choreography> {
  await choreographyRepository.resetToDefault(trackId);
  return choreographyRepository.getChoreography(trackId);
}
