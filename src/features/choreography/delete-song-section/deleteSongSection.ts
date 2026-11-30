import type { Choreography, SongSectionId } from '@/domain/choreography';
import type { ChoreographyRepository } from '../data/ChoreographyRepository';

/** Removes a song section and saves the choreography. Its steps stay where they are. */
export async function deleteSongSection(
  choreographyRepository: ChoreographyRepository,
  choreography: Choreography,
  songSectionId: SongSectionId,
): Promise<Choreography> {
  const updated = choreography.removeSongSection(songSectionId);
  await choreographyRepository.saveChoreography(updated);
  return updated;
}
