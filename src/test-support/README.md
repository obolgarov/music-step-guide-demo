# test-support

Helpers shared by tests. Not part of the app build.

- `renderWithDependencies.ts`: `createTestDependencies()` builds the app's real dependencies on
  fresh in-memory storage (any option can be overridden, e.g. the built-in data), and
  `renderWithDependencies()` renders a component with them, the same way `App` provides them.
  Integration tests use these instead of mocking modules (plan.md, section 7.3).
