import type { Choreography, SongSectionChanges, SongSectionId } from '@/domain/choreography';
import type { ChoreographyRepository } from '../data/ChoreographyRepository';

/**
 * Renames a song section or changes its times (e.g. "Set start to current time"), and saves.
 * Changes that make sections overlap, or end before they start, are refused.
 */
export async function editSongSection(
  choreographyRepository: ChoreographyRepository,
  choreography: Choreography,
  songSectionId: SongSectionId,
  changes: SongSectionChanges,
): Promise<Choreography> {
  const updated = choreography.updateSongSection(songSectionId, changes);
  await choreographyRepository.saveChoreography(updated);
  return updated;
}
