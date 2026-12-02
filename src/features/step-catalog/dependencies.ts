import type { Track } from '@/domain/media';
import type { ChoreographyRepository } from '@/features/choreography';
import { defineDependencies } from '@/shared/defineDependencies';
import type { DanceStepRepository } from './data/DanceStepRepository';

/**
 * The one thing the step catalog needs from the track list: listing the tracks, to find where a
 * dance step is used. Declared here (the track repository fits it) because the tracks feature
 * already uses the step catalog, and features never depend on each other in a cycle.
 */
export interface TrackLister {
  listTracks(): Promise<Track[]>;
}

/** What the step catalog feature needs from the outside. Provided by the app's composition root. */
export interface StepCatalogDependencies {
  danceStepRepository: DanceStepRepository;
  /** Deleting a dance step makes its placements in every choreography unnamed. */
  choreographyRepository: ChoreographyRepository;
  trackLister: TrackLister;
}

export const stepCatalogDependencies = defineDependencies<StepCatalogDependencies>('step catalog');
