# built-in

Static data files for everything that ships with the app ("built-in" in the glossary). They are
read-only and bundled at build time; [infrastructure/built-in/](../infrastructure/built-in/)
loads and checks them.

- `tracks.json`: the built-in tracks (YouTube videos from NoCopyrightSounds that allow
  embedding).
- `dance-steps.json`: the built-in step catalog. Each step's image is in
  `public/built-in/step-images/`.
- [choreographies/](choreographies/): the default choreography for each built-in track.

Ids here are readable strings (`step-touch`, `sky-high`). Things the user creates get generated
ids.
