/**
 * The app's composition root: the one place that decides which implementation of each dependency
 * is used. Pages get the dependencies through Svelte context, so tests can swap any of them.
 */
import { getContext, setContext } from 'svelte';
import { loadBuiltInData, type BuiltInData } from '@/infrastructure/built-in';
import {
  ChoreographyRepository,
  DanceStepRepository,
  TrackRepository,
} from '@/infrastructure/repositories';
import {
  createBrowserKeyValueStore,
  migrateToCurrentSchema,
  type KeyValueStore,
} from '@/infrastructure/storage';

export interface AppDependencies {
  /** False when changes can't be saved (e.g. the browser blocks localStorage). */
  isStoragePersistent: boolean;
  trackRepository: TrackRepository;
  danceStepRepository: DanceStepRepository;
  choreographyRepository: ChoreographyRepository;
}

export interface DependencyOptions {
  /** Where tracks, dance steps and choreographies are saved. Defaults to the browser's storage. */
  keyValueStore?: KeyValueStore;
  /** The data that ships with the app. Defaults to the files in src/built-in/. */
  builtInData?: BuiltInData;
}

export async function createDependencies(
  options: DependencyOptions = {},
): Promise<AppDependencies> {
  const keyValueStore = options.keyValueStore ?? createBrowserKeyValueStore();
  const builtInData = options.builtInData ?? loadBuiltInData();

  await migrateToCurrentSchema(keyValueStore);

  return {
    isStoragePersistent: keyValueStore.isPersistent,
    trackRepository: new TrackRepository(keyValueStore, builtInData.tracks),
    danceStepRepository: new DanceStepRepository(keyValueStore, builtInData.danceSteps),
    choreographyRepository: new ChoreographyRepository(
      keyValueStore,
      builtInData.defaultChoreographies,
    ),
  };
}

/** The Svelte context key. Exported only for the test helper `renderWithDependencies`. */
export const dependenciesContextKey = Symbol('app-dependencies');

/** Makes the dependencies available to every component below the caller (called by App). */
export function provideDependencies(dependencies: AppDependencies): void {
  setContext(dependenciesContextKey, dependencies);
}

/** Gets the app's dependencies inside a component. */
export function useDependencies(): AppDependencies {
  const dependencies = getContext<AppDependencies | undefined>(dependenciesContextKey);
  if (!dependencies) {
    throw new Error(
      'No dependencies found. Render inside App, or use renderWithDependencies in tests.',
    );
  }
  return dependencies;
}
