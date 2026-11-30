import { InMemoryKeyValueStore } from './InMemoryKeyValueStore';
import type { KeyValueStore } from './KeyValueStore';
import { LocalStorageKeyValueStore } from './LocalStorageKeyValueStore';

/**
 * Uses localStorage when the browser allows it. Otherwise (e.g. storage blocked in a private
 * window) the app keeps working with in-memory storage, and `isPersistent` is false so the UI
 * can warn that changes won't be saved.
 */
export function createBrowserKeyValueStore(): KeyValueStore {
  return isLocalStorageAvailable() ? new LocalStorageKeyValueStore() : new InMemoryKeyValueStore();
}

function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__storage-test__';
    window.localStorage.setItem(testKey, testKey);
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}
