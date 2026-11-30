# domain

Business rules for the app's concepts, and nothing else: plain TypeScript, no Svelte, no storage.
Terms follow the glossary in [PLAN.md, section 3.0](../../PLAN.md).

| Domain                         | Concepts                                                                                                         |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| [media/](media/)               | What can be played: `Track`, `TrackSource`, `Seconds`                                                            |
| [choreography/](choreography/) | What happens when in a track: `Choreography`, `StepPlacement`, `SongSection`, and the step catalog's `DanceStep` |

Each domain owns its own types, including ids and time values. A domain uses another domain's
types only in its translation files (`from<Other>.ts`); ESLint enforces this. Import a domain
through its `index.ts`, e.g. `import { Choreography } from '@/domain/choreography'`.
