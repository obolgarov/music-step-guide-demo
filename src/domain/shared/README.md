# domain/shared

Small building blocks used by every domain module.

- `Seconds.ts`: `Seconds`, the only unit of time in the domain; `seconds()` creates one and
  rejects negative or non-finite numbers; `formatTime()` shows a time as `1:05` or `1:05.3`.
- `Brand.ts`: `Brand<Value, Name>`, which makes ids and units distinct types (a `TrackId` can't be
  passed where a `DanceStepId` is expected).
- `createId.ts`: new unique ids for things the user creates.
- `Origin.ts`: `'built-in' | 'user'`.
