import type { TrackId } from '@/domain/media';
import type { TrackRepository } from '../data/TrackRepository';

/** Gives any track a new title. A built-in track's new title is saved in the browser. */
export function renameTrack(
  trackRepository: TrackRepository,
  trackId: TrackId,
  title: string,
): Promise<void> {
  return trackRepository.renameTrack(trackId, title);
}
