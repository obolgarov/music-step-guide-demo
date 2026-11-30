# features

What the app can do. Each feature is a system made of use cases (PLAN.md, section 4.2.1).

| Feature                        | What it is for                                                             |
| ------------------------------ | -------------------------------------------------------------------------- |
| [tracks/](tracks/)             | The user's track list: add, rename, delete and play tracks; the track page |
| [choreography/](choreography/) | What happens when in a track: saving and loading choreographies            |
| [step-catalog/](step-catalog/) | The dance steps: loading and saving them; the catalog page                 |

Inside a feature:

- one folder per **use case**, named verb–noun (`add-track/`), with its logic, views, state and
  tests; folders named after **what the user sees** (`track-list/`) hold views and state several
  use cases share;
- `data/`: the feature's repository, its data checking and its built-in data;
- `dependencies.ts`: what the feature needs from the outside, provided by the app;
- `index.ts`: the feature's public API.

Other code uses a feature only through its `index.ts`, never in a cycle (`tracks` uses
`choreography` and `step-catalog`; they don't use `tracks`).
