# Tracks

The user's track list and everything done with a track: adding, renaming, deleting, playing and
practising it on its track page. Built-in tracks are already in the list, as if added first, and
work like added tracks except that they can't be deleted.

## Use cases

- [track-list/](track-list/): what the user sees first: the track list page and its track cards.
- [add-track/](add-track/): add a track from a pasted YouTube link.
- [rename-track/](rename-track/): give any track a new title.
- [delete-track/](delete-track/): delete an added track and its choreography.
- [play-track/](play-track/): play a track, control it, and follow its playhead.
- [track-page/](track-page/): the page for one track: its player and the step reel.
- [data/](data/): `TrackRepository` and the built-in tracks.

## How it fits

- Depends on: [domain/media](../../domain/media/) and the choreography domain's translations,
  [choreography](../choreography/) (the step reel, and `ChoreographyRepository`),
  [step-catalog](../step-catalog/) (`DanceStepRepository`, for the dance steps shown in the reel),
  [infrastructure/media-players](../../infrastructure/media-players/) and
  [shared](../../shared/).
- Used by: the route table (`#/` and `#/track/:trackId`) and the composition root in
  [app/](../../app/).

## Public API

- `TrackListPage`, `TrackPage`: views the route table uses as pages.
- `TrackRepository`, `NewTrack`, `loadBuiltInTracks`: data access, for the composition root.
- `tracksDependencies`, `TracksDependencies`: what this feature needs (`trackRepository`,
  `choreographyRepository`, `danceStepRepository`, `playerRegistry`).
