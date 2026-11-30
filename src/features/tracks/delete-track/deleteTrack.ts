import { trackIdFromMedia } from '@/domain/choreography';
import type { TrackId } from '@/domain/media';
import type { ChoreographyRepository } from '@/features/choreography';
import type { TrackRepository } from '../data/TrackRepository';

/**
 * Deletes a track the user added, together with its choreography (steps and song sections).
 * Built-in tracks can't be deleted.
 */
export async function deleteTrack(
  repositories: {
    trackRepository: TrackRepository;
    choreographyRepository: ChoreographyRepository;
  },
  trackId: TrackId,
): Promise<void> {
  await repositories.trackRepository.deleteTrack(trackId);
  await repositories.choreographyRepository.deleteChoreography(trackIdFromMedia(trackId));
}
