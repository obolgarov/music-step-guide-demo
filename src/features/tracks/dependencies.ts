import type { ChoreographyRepository } from '@/features/choreography';
import type { DanceStepRepository } from '@/features/step-catalog';
import type { PlayerRegistry } from '@/infrastructure/media-players';
import { defineDependencies } from '@/shared/defineDependencies';
import type { TrackRepository } from './data/TrackRepository';

/** What the tracks feature needs from the outside. Provided by the app's composition root. */
export interface TracksDependencies {
  trackRepository: TrackRepository;
  /** The track page shows a track's choreography; deleting a track also deletes it. */
  choreographyRepository: ChoreographyRepository;
  /** The track page shows each step's dance step (name, image, description). */
  danceStepRepository: DanceStepRepository;
  /** Recognises and looks up pasted links, and creates players. */
  playerRegistry: PlayerRegistry;
}

export const tracksDependencies = defineDependencies<TracksDependencies>('tracks');
