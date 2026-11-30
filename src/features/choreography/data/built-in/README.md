# choreography/data/built-in

The default choreography for each built-in track, one JSON file per track named after the track's
id (`sky-high.json`). Each file has the `trackId`, its `steps` (step placements; a step without
`danceStepId` is an unnamed step, and dance step ids refer to the built-in step catalog) and its
`songSections`.

A user's edits are saved separately as an override and never change these files. The step times
are a demo arrangement, not synced to the music's beat.
