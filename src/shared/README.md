# shared

Generic helpers used anywhere. They take plain values and know nothing about the app's domains or
features (enforced by ESLint).

- [ui/](ui/): generic UI components: `ActionMenu`, `Button`, `ImageWithFallback`, `Sheet`,
  `TextArea`, `TextField`, `TimeInput`.
- `paths.ts`: the paths of the app's pages (`trackPagePath(trackId)`, `catalogPath`, …) and
  `linkTo(path)` for hash links. Links and the route table both use these.
- `formatTime.ts`: shows a number of seconds as `1:05` or `1:05.3`; `parseTime.ts` reads a typed
  time back ("1:05.3" or plain seconds).
- `dataChecks.ts`: small helpers for checking unknown data before trusting it
  (`asRecord`, `requiredString`, `parseListSkippingInvalid`, …). Each feature's `data/` uses them.
- `defineDependencies.ts`: how a feature declares the dependencies it needs; the app provides them
  and the feature's views read them with `use()`.
