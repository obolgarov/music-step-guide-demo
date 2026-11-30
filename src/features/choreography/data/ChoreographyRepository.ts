import { Choreography, type ChoreographyData, type TrackId } from '@/domain/choreography';
import type { KeyValueStore } from '@/infrastructure/storage';
import { parseChoreographyData } from './parseChoreographyData';

/**
 * Loads and saves the choreography for each track.
 *
 * Built-in tracks come with a default choreography. When the user edits one, the whole edited
 * choreography is saved as an "override"; "reset to default" simply deletes the override.
 */
export class ChoreographyRepository {
  private readonly defaults: ReadonlyMap<TrackId, ChoreographyData>;

  constructor(
    private readonly store: KeyValueStore,
    defaultChoreographies: readonly ChoreographyData[],
  ) {
    this.defaults = new Map(defaultChoreographies.map((data) => [data.trackId, data]));
  }

  /** The saved choreography if there is one, otherwise the default, otherwise an empty one. */
  async getChoreography(trackId: TrackId): Promise<Choreography> {
    const saved = await this.readSaved(trackId);
    if (saved) return saved;

    const defaultData = this.defaults.get(trackId);
    return defaultData ? Choreography.fromData(defaultData) : Choreography.empty(trackId);
  }

  async saveChoreography(choreography: Choreography): Promise<void> {
    await this.store.write(storageKey(choreography.trackId), choreography.toData());
  }

  /** True for built-in tracks, which come with a default choreography to reset to. */
  hasDefault(trackId: TrackId): boolean {
    return this.defaults.has(trackId);
  }

  /** True when a built-in track's choreography has been edited by the user. */
  async hasOverride(trackId: TrackId): Promise<boolean> {
    return this.defaults.has(trackId) && (await this.readSaved(trackId)) !== undefined;
  }

  /** Deletes the user's edits of a built-in track's choreography, bringing back the default. */
  async resetToDefault(trackId: TrackId): Promise<void> {
    if (!this.defaults.has(trackId)) {
      throw new Error(`Track "${trackId}" has no default choreography to reset to`);
    }
    await this.store.remove(storageKey(trackId));
  }

  /** Deletes a track's saved choreography, e.g. when the user removes the track. */
  async deleteChoreography(trackId: TrackId): Promise<void> {
    await this.store.remove(storageKey(trackId));
  }

  private async readSaved(trackId: TrackId): Promise<Choreography | undefined> {
    const stored = await this.store.read(storageKey(trackId));
    if (stored === undefined) return undefined;

    try {
      return Choreography.fromData({ ...parseChoreographyData(stored), trackId });
    } catch (error) {
      // Keep the broken data in storage (it may be recoverable) but don't let it break the app.
      console.warn(`Ignoring a broken saved choreography for track "${trackId}"`, error);
      return undefined;
    }
  }
}

function storageKey(trackId: TrackId): string {
  return `choreography.${trackId}`;
}
