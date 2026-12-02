/**
 * The composition root: the one place that decides which implementation of each dependency is
 * used. `featureContexts` then gives each feature the dependencies it declared it needs.
 */
import type { ChoreographyData, DanceStep } from '@/domain/choreography';
import type { Track } from '@/domain/media';
import { ChoreographyRepository, loadDefaultChoreographies } from '@/features/choreography';
import {
  DanceStepRepository,
  loadBuiltInDanceSteps,
  stepCatalogDependencies,
} from '@/features/step-catalog';
import { loadBuiltInTracks, TrackRepository, tracksDependencies } from '@/features/tracks';
import { createPlayerRegistry, type PlayerRegistry } from '@/infrastructure/media-players';
import {
  createBrowserKeyValueStore,
  migrateToCurrentSchema,
  type KeyValueStore,
} from '@/infrastructure/storage';

export interface AppDependencies {
  trackRepository: TrackRepository;
  danceStepRepository: DanceStepRepository;
  choreographyRepository: ChoreographyRepository;
  /** Recognises track links and creates the right media player for each kind of track source. */
  playerRegistry: PlayerRegistry;
}

/** The data that ships with the app. */
export interface BuiltInData {
  tracks: Track[];
  danceSteps: DanceStep[];
  defaultChoreographies: ChoreographyData[];
}

export interface DependencyOptions {
  /** Where tracks, dance steps and choreographies are saved. Defaults to the browser's storage. */
  keyValueStore?: KeyValueStore;
  /** Defaults to the built-in data files of each feature. */
  builtInData?: BuiltInData;
  /** The supported track sources and their players. Defaults to the real ones (YouTube). */
  playerRegistry?: PlayerRegistry;
}

export function loadBuiltInData(): BuiltInData {
  return {
    tracks: loadBuiltInTracks(),
    danceSteps: loadBuiltInDanceSteps(),
    defaultChoreographies: loadDefaultChoreographies(),
  };
}

export async function createDependencies(
  options: DependencyOptions = {},
): Promise<AppDependencies> {
  const keyValueStore = options.keyValueStore ?? createBrowserKeyValueStore();
  const builtInData = options.builtInData ?? loadBuiltInData();

  await migrateToCurrentSchema(keyValueStore);

  return {
    trackRepository: new TrackRepository(keyValueStore, builtInData.tracks),
    danceStepRepository: new DanceStepRepository(keyValueStore, builtInData.danceSteps),
    choreographyRepository: new ChoreographyRepository(
      keyValueStore,
      builtInData.defaultChoreographies,
    ),
    playerRegistry: options.playerRegistry ?? createPlayerRegistry(),
  };
}

/** Each feature's dependencies, as Svelte context entries. Provided by App (and by tests). */
export function featureContexts(dependencies: AppDependencies): Map<symbol, unknown> {
  return new Map<symbol, unknown>([
    tracksDependencies.provide({
      trackRepository: dependencies.trackRepository,
      choreographyRepository: dependencies.choreographyRepository,
      danceStepRepository: dependencies.danceStepRepository,
      playerRegistry: dependencies.playerRegistry,
    }),
    stepCatalogDependencies.provide({
      danceStepRepository: dependencies.danceStepRepository,
      choreographyRepository: dependencies.choreographyRepository,
      trackLister: dependencies.trackRepository,
    }),
  ]);
}
