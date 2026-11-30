import { StorageWriteError, type KeyValueStore } from './KeyValueStore';

/**
 * Stores values as JSON in the browser's localStorage.
 * Every key gets a prefix, so the app's data doesn't mix with anything else on the same origin.
 */
export class LocalStorageKeyValueStore implements KeyValueStore {
  readonly isPersistent = true;

  constructor(
    private readonly storage: Storage = window.localStorage,
    private readonly keyPrefix = 'music-step-guide.',
  ) {}

  async read(key: string): Promise<unknown> {
    const json = this.storage.getItem(this.keyPrefix + key);
    if (json === null) return undefined;

    try {
      return JSON.parse(json) as unknown;
    } catch {
      console.warn(`Ignoring unreadable stored value for "${key}"`);
      return undefined;
    }
  }

  async write(key: string, value: unknown): Promise<void> {
    try {
      this.storage.setItem(this.keyPrefix + key, JSON.stringify(value));
    } catch (error) {
      throw new StorageWriteError(`Could not save "${key}". The browser's storage may be full.`, {
        cause: error,
      });
    }
  }

  async remove(key: string): Promise<void> {
    this.storage.removeItem(this.keyPrefix + key);
  }
}
