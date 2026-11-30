import { beforeEach, describe, expect, it } from 'vitest';
import { StorageWriteError } from '../KeyValueStore';
import { LocalStorageKeyValueStore } from '../LocalStorageKeyValueStore';
import { describeKeyValueStoreContract } from './keyValueStoreContract';

describe('LocalStorageKeyValueStore', () => {
  beforeEach(() => window.localStorage.clear());

  describeKeyValueStoreContract(() => new LocalStorageKeyValueStore(window.localStorage));

  it('is persistent', () => {
    expect(new LocalStorageKeyValueStore(window.localStorage).isPersistent).toBe(true);
  });

  it('stores values as JSON under prefixed keys', async () => {
    const store = new LocalStorageKeyValueStore(window.localStorage, 'test.');
    await store.write('record', { a: 1 });

    expect(window.localStorage.getItem('test.record')).toBe('{"a":1}');
  });

  it('does not see values stored under a different prefix', async () => {
    await new LocalStorageKeyValueStore(window.localStorage, 'other.').write('record', 1);

    expect(
      await new LocalStorageKeyValueStore(window.localStorage, 'test.').read('record'),
    ).toBeUndefined();
  });

  it('treats an unreadable stored value as missing', async () => {
    window.localStorage.setItem('test.record', '{not json');
    const store = new LocalStorageKeyValueStore(window.localStorage, 'test.');

    expect(await store.read('record')).toBeUndefined();
  });

  it('throws StorageWriteError when the browser refuses to save', async () => {
    const fullStorage = {
      ...window.localStorage,
      setItem: () => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      },
    } as Storage;
    const store = new LocalStorageKeyValueStore(fullStorage);

    await expect(store.write('record', 1)).rejects.toBeInstanceOf(StorageWriteError);
  });
});
