import type { KeyValueStore } from './KeyValueStore';

/**
 * Keeps data in memory only. Used in tests, and as a fallback when localStorage is unavailable.
 * Values are copied on the way in and out, so it behaves like real storage.
 */
export class InMemoryKeyValueStore implements KeyValueStore {
  readonly isPersistent = false;
  private readonly values = new Map<string, unknown>();

  async read(key: string): Promise<unknown> {
    const value = this.values.get(key);
    return value === undefined ? undefined : structuredClone(value);
  }

  async write(key: string, value: unknown): Promise<void> {
    this.values.set(key, structuredClone(value));
  }

  async remove(key: string): Promise<void> {
    this.values.delete(key);
  }
}
