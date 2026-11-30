# test-support

Helpers shared by tests. Not part of the app build.

- `renderWithDependencies.ts`: `createTestDependencies()` builds the app's real dependencies on
  fresh in-memory storage with fake media players (any option can be overridden, e.g. the built-in data), and
  `renderWithDependencies()` renders a component with them, the same way `App` provides them.
  Integration tests use these instead of mocking modules (PLAN.md, section 7.3).
- `FakeMediaPlayer.ts`: a `MediaPlayer` that plays nothing and lets the test control time
  (`advanceTo`), errors (`fail`) and the end (`end`). `createFakePlayerRegistry()` recognises real
  YouTube links but creates fake players, and lists them so a test can control the one a component
  uses. Its track lookup finds every video (titled "Video <id>") unless the test passes its own
  `lookUpTrack`. `createTestDependencies()` uses it by default, so tests never contact YouTube.
