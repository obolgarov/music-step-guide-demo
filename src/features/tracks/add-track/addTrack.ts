import type { Track } from '@/domain/media';
import type { NewTrack, TrackRepository } from '../data/TrackRepository';

/** Adds a track to the user's track list, after the tracks already in it. */
export function addTrack(trackRepository: TrackRepository, newTrack: NewTrack): Promise<Track> {
  return trackRepository.addTrack(newTrack);
}
