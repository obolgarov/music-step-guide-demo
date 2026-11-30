import { describe, expect, it } from 'vitest';
import { InMemoryKeyValueStore } from '../InMemoryKeyValueStore';
import { describeKeyValueStoreContract } from './keyValueStoreContract';

describe('InMemoryKeyValueStore', () => {
  describeKeyValueStoreContract(() => new InMemoryKeyValueStore());

  it('is not persistent', () => {
    expect(new InMemoryKeyValueStore().isPersistent).toBe(false);
  });
});
