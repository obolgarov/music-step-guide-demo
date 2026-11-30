import type { Choreography, NewSongSection, StepTime } from '@/domain/choreography';
import type { ChoreographyRepository } from '../data/ChoreographyRepository';

/** Adds a song section and saves the choreography. Overlapping sections are refused. */
export async function addSongSection(
  choreographyRepository: ChoreographyRepository,
  choreography: Choreography,
  newSongSection: NewSongSection,
): Promise<Choreography> {
  const updated = choreography.addSongSection(newSongSection);
  await choreographyRepository.saveChoreography(updated);
  return updated;
}

/**
 * Where a new song section starts out: at the playhead, ending where the next song section
 * starts, or at the end of the track (or 15 seconds later when the length isn't known yet).
 * The user names it and can adjust both times in the editor.
 */
export function proposeSongSectionTimes(
  choreography: Choreography,
  playhead: StepTime,
  trackLength: StepTime | undefined,
): { start: StepTime; end: StepTime } {
  const start = Math.round(playhead * 10) / 10;
  const nextSection = choreography.songSections.find((songSection) => songSection.start > start);
  const end = nextSection?.start ?? trackLength ?? start + 15;
  return { start, end: Math.max(end, start + 1) };
}
