import { describe } from 'vitest';
import { InMemoryKeyValueStore } from '../InMemoryKeyValueStore';
import { describeKeyValueStoreContract } from './keyValueStoreContract';

describe('InMemoryKeyValueStore', () => {
  describeKeyValueStoreContract(() => new InMemoryKeyValueStore());
});
