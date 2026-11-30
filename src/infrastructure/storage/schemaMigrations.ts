import type { KeyValueStore } from './KeyValueStore';

/**
 * Stored data carries a schema version. When a release changes the shape of stored data, it adds a
 * migration that converts the old shape to the new one, and bumps CURRENT_SCHEMA_VERSION.
 * Migrations work through the KeyValueStore interface, so they run the same on every backend.
 */
export const CURRENT_SCHEMA_VERSION = 1;

export interface SchemaMigration {
  /** The version the data has after this migration ran. */
  toVersion: number;
  description: string;
  migrate(store: KeyValueStore): Promise<void>;
}

/** All migrations, oldest first. Version 1 is the first released shape, so there are none yet. */
export const schemaMigrations: readonly SchemaMigration[] = [];

const SCHEMA_VERSION_KEY = 'schemaVersion';

export async function migrateToCurrentSchema(
  store: KeyValueStore,
  migrations: readonly SchemaMigration[] = schemaMigrations,
  currentVersion: number = CURRENT_SCHEMA_VERSION,
): Promise<void> {
  const storedVersion = await store.read(SCHEMA_VERSION_KEY);

  if (typeof storedVersion !== 'number') {
    // Nothing stored yet: a first visit. The data will be written in the current shape.
    await store.write(SCHEMA_VERSION_KEY, currentVersion);
    return;
  }

  if (storedVersion > currentVersion) {
    console.warn(
      `Stored data has schema version ${storedVersion}, newer than this app (${currentVersion}). Leaving it unchanged.`,
    );
    return;
  }

  const pendingMigrations = migrations
    .filter((migration) => migration.toVersion > storedVersion)
    .filter((migration) => migration.toVersion <= currentVersion)
    .sort((a, b) => a.toVersion - b.toVersion);

  for (const migration of pendingMigrations) {
    await migration.migrate(store);
    // Saved after each step, so an interrupted upgrade continues where it stopped.
    await store.write(SCHEMA_VERSION_KEY, migration.toVersion);
  }
}
