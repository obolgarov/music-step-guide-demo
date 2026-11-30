/**
 * Storage for small JSON records (tracks, dance steps, choreographies).
 *
 * The interface is async even though localStorage is synchronous, so that asynchronous backends
 * (like IndexedDB) can be added later without changing any callers.
 */
export interface KeyValueStore {
  /** False when data only lives in memory and is lost on reload (e.g. localStorage is blocked). */
  readonly isPersistent: boolean;

  /** Returns a copy of the stored value, or `undefined` if nothing is stored under the key. */
  read(key: string): Promise<unknown>;

  /** Stores a copy of a JSON-compatible value. Throws `StorageWriteError` if it can't be saved. */
  write(key: string, value: unknown): Promise<void>;

  remove(key: string): Promise<void>;
}

/** Thrown when a value can't be saved, e.g. because the browser's storage is full. */
export class StorageWriteError extends Error {
  override name = 'StorageWriteError';
}
