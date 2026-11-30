# infrastructure/built-in

Loads the static data files in [src/built-in/](../../built-in/) and checks them with the same
parsers used for stored data.

- `builtInData.ts`: `loadBuiltInData()` returns the built-in tracks, dance steps and default
  choreographies.

Its test (`__test__/builtInData.test.ts`) checks that the data files are valid and consistent:
unique ids, every choreography belongs to a built-in track and uses only built-in dance steps,
and every dance step's image file exists. Used by [app/dependencies.ts](../../app/dependencies.ts).
