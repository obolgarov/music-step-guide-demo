import { describe, expect, it, vi } from 'vitest';
import { InMemoryKeyValueStore } from '../InMemoryKeyValueStore';
import { migrateToCurrentSchema, type SchemaMigration } from '../schemaMigrations';

function renameKeyMigration(toVersion: number, from: string, to: string): SchemaMigration {
  return {
    toVersion,
    description: `rename ${from} to ${to}`,
    async migrate(store) {
      await store.write(to, await store.read(from));
      await store.remove(from);
    },
  };
}

describe('migrateToCurrentSchema', () => {
  it('marks an empty store with the current version', async () => {
    const store = new InMemoryKeyValueStore();

    await migrateToCurrentSchema(store, [], 3);

    expect(await store.read('schemaVersion')).toBe(3);
  });

  it('runs only the pending migrations, in order, and records each version', async () => {
    const store = new InMemoryKeyValueStore();
    await store.write('schemaVersion', 1);
    await store.write('a', 'value');

    await migrateToCurrentSchema(
      store,
      [renameKeyMigration(3, 'b', 'c'), renameKeyMigration(2, 'a', 'b')],
      3,
    );

    expect(await store.read('c')).toBe('value');
    expect(await store.read('a')).toBeUndefined();
    expect(await store.read('schemaVersion')).toBe(3);
  });

  it('does nothing when the data is already current', async () => {
    const store = new InMemoryKeyValueStore();
    await store.write('schemaVersion', 2);
    const migration = { ...renameKeyMigration(2, 'a', 'b'), migrate: vi.fn() };

    await migrateToCurrentSchema(store, [migration], 2);

    expect(migration.migrate).not.toHaveBeenCalled();
  });

  it('leaves data from a newer app version unchanged', async () => {
    const store = new InMemoryKeyValueStore();
    await store.write('schemaVersion', 5);
    vi.spyOn(console, 'warn').mockImplementation(() => {});

    await migrateToCurrentSchema(store, [], 2);

    expect(await store.read('schemaVersion')).toBe(5);
  });
});
