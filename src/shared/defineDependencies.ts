import { getContext } from 'svelte';

/**
 * Declares the dependencies a feature needs from the outside (repositories, the player registry…).
 * The app's composition root provides them through Svelte context; the feature's views read them
 * with `use()`. Tests provide their own (see test-support/renderWithDependencies.ts).
 *
 *   export const tracksDependencies = defineDependencies<TracksDependencies>('tracks');
 *   const { trackRepository } = tracksDependencies.use();
 */
export function defineDependencies<Dependencies>(featureName: string) {
  const contextKey = Symbol(`${featureName} dependencies`);

  return {
    /** A [key, value] entry for Svelte's context map. Used by the app and by tests. */
    provide(dependencies: Dependencies): [symbol, Dependencies] {
      return [contextKey, dependencies];
    },

    /** Reads the dependencies inside a component. */
    use(): Dependencies {
      const dependencies = getContext<Dependencies | undefined>(contextKey);
      if (!dependencies) {
        throw new Error(
          `No ${featureName} dependencies found. Render inside App, or use renderWithDependencies in tests.`,
        );
      }
      return dependencies;
    },
  };
}
