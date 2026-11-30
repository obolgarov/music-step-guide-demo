# domain

The domain model: the app's concepts and rules, in plain TypeScript. No Svelte, no storage, no
UI. Everything else depends on the domain; the domain depends on nothing (enforced by ESLint).
Terms follow the glossary in [PLAN.md, section 3.0](../../PLAN.md).

| Module                         | Concepts                                                           |
| ------------------------------ | ------------------------------------------------------------------ |
| [shared/](shared/)             | `Seconds`, `formatTime`, ids, `Origin` (built-in or user)          |
| [media/](media/)               | `Track`, `TrackSource` (what can be played)                        |
| [catalog/](catalog/)           | `DanceStep`, `ImageSource` (which steps exist)                     |
| [choreography/](choreography/) | `Choreography`, `StepPlacement`, `SongSection` (what happens when) |

Import a module through its `index.ts`, e.g. `import { Choreography } from '@/domain/choreography'`.
