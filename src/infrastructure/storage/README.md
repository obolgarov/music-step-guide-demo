# infrastructure/storage

Storage backends. The app can have several side by side, and each kind of data uses whichever
fits. All v1 data uses a `KeyValueStore`.

- `KeyValueStore.ts`: the interface for small JSON records (async, so asynchronous backends can be
  added later), plus `StorageWriteError` for when saving fails (e.g. storage full).
- `LocalStorageKeyValueStore.ts`: stores JSON in the browser's localStorage, under keys prefixed
  with `music-step-guide.`.
- `InMemoryKeyValueStore.ts`: memory only. Used in tests and as the fallback when localStorage is
  blocked (`isPersistent` is then `false`).
- `createBrowserKeyValueStore.ts`: picks localStorage if the browser allows it, otherwise memory.
- `schemaMigrations.ts`: the stored `schemaVersion` and the list of migrations;
  `migrateToCurrentSchema()` runs pending migrations at startup, on any backend.

Every backend must pass the shared contract suite in `__test__/keyValueStoreContract.ts`.
Used by [repositories/](../repositories/) and wired up in [app/dependencies.ts](../../app/dependencies.ts).
