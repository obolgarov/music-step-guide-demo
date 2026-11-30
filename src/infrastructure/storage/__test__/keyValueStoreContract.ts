import { describe, expect, it } from 'vitest';
import type { KeyValueStore } from '../KeyValueStore';

/**
 * The behaviour every KeyValueStore backend must have. Each backend's integration test calls this
 * with a function that creates a fresh, empty store.
 */
export function describeKeyValueStoreContract(createStore: () => KeyValueStore): void {
  describe('KeyValueStore contract', () => {
    it('returns undefined for a key that was never written', async () => {
      expect(await createStore().read('missing')).toBeUndefined();
    });

    it('reads back what was written', async () => {
      const store = createStore();
      const value = { title: 'Song', steps: [{ at: 1.5 }], tags: ['a'], active: true, note: null };

      await store.write('record', value);

      expect(await store.read('record')).toEqual(value);
    });

    it('stores numbers, strings and arrays at the top level', async () => {
      const store = createStore();
      await store.write('number', 2);
      await store.write('string', 'text');
      await store.write('array', [1, 2]);

      expect(await store.read('number')).toBe(2);
      expect(await store.read('string')).toBe('text');
      expect(await store.read('array')).toEqual([1, 2]);
    });

    it('overwrites an existing value', async () => {
      const store = createStore();
      await store.write('record', { version: 1 });
      await store.write('record', { version: 2 });

      expect(await store.read('record')).toEqual({ version: 2 });
    });

    it('removes a value', async () => {
      const store = createStore();
      await store.write('record', { version: 1 });
      await store.remove('record');

      expect(await store.read('record')).toBeUndefined();
    });

    it('ignores removing a key that does not exist', async () => {
      await expect(createStore().remove('missing')).resolves.toBeUndefined();
    });

    it('keeps keys separate', async () => {
      const store = createStore();
      await store.write('first', 1);
      await store.write('second', 2);
      await store.remove('first');

      expect(await store.read('second')).toBe(2);
    });

    it('stores copies, so changing an object afterwards does not change the stored value', async () => {
      const store = createStore();
      const value = { items: [1] };
      await store.write('record', value);
      value.items.push(2);

      const readValue = (await store.read('record')) as { items: number[] };
      readValue.items.push(3);

      expect(await store.read('record')).toEqual({ items: [1] });
    });
  });
}
