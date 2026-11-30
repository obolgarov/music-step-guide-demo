import type { ChoreographyRepository } from '@/features/choreography';
import type { PlayerRegistry } from '@/infrastructure/media-players';
import { defineDependencies } from '@/shared/defineDependencies';
import type { TrackRepository } from './data/TrackRepository';

/** What the tracks feature needs from the outside. Provided by the app's composition root. */
export interface TracksDependencies {
  trackRepository: TrackRepository;
  /** Deleting a track also deletes its choreography. */
  choreographyRepository: ChoreographyRepository;
  /** Recognises and looks up pasted links, and creates players. */
  playerRegistry: PlayerRegistry;
}

export const tracksDependencies = defineDependencies<TracksDependencies>('tracks');
