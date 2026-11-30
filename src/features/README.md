# features

One folder per feature slice. A slice holds everything for one thing the user does: its page,
components, state and use cases.

| Slice                            | What it is for                                                     |
| -------------------------------- | ------------------------------------------------------------------ |
| [track-library/](track-library/) | Browse built-in and user tracks; add your own YouTube link         |
| [track-page/](track-page/)       | The main screen for one track: play it, follow and edit its steps  |
| [step-catalog/](step-catalog/)   | Browse the dance steps; add and edit your own                      |
| [playback/](playback/)           | Play a track and follow its playhead, for any kind of track source |
| [playback-test/](playback-test/) | Temporary manual test page for playback (`#/dev/playback`)         |

Rules:

- Other code imports a slice only through its `index.ts` (enforced by ESLint). Inside a slice,
  use relative imports.
- A slice gets repositories and other dependencies with `useDependencies()` from
  [app/dependencies.ts](../app/dependencies.ts), never by creating them itself.
- Each slice's README follows the feature template (purpose, what the user can do, how it fits,
  public API, main files).
