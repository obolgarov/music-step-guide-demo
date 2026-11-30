# Tracks

The user's track list and everything done with a track: adding, renaming, deleting and playing
it. Built-in tracks are already in the list, as if added first, and work like added tracks except
that they can't be deleted.

## Use cases

- [track-list/](track-list/): what the user sees: the track list page and its track cards.
- [add-track/](add-track/): add a track from a pasted YouTube link.
- [rename-track/](rename-track/): give any track a new title.
- [delete-track/](delete-track/): delete an added track and its choreography.
- [play-track/](play-track/): play a track and follow its playhead.
- [track-page/](track-page/): the page for one track (a placeholder layout for now).
- [playback-test/](playback-test/): a temporary page for trying out playback by hand.
- [data/](data/): `TrackRepository` and the built-in tracks.

## How it fits

- Depends on: [domain/media](../../domain/media/) (and choreography translations),
  [choreography](../choreography/) (`ChoreographyRepository`, to delete a track's choreography),
  [step-catalog](../step-catalog/) (dance step names on the test page),
  [infrastructure/media-players](../../infrastructure/media-players/) and
  [shared](../../shared/).
- Used by: the route table (`#/`, `#/track/:trackId`, `#/dev/playback`) and the composition
  root in [app/](../../app/).

## Public API

- `TrackListPage`, `TrackPage`, `PlaybackTestPage`: views the route table uses as pages.
- `TrackRepository`, `NewTrack`, `loadBuiltInTracks`: data access, for the composition root.
- `tracksDependencies`, `TracksDependencies`: what this feature needs (`trackRepository`,
  `choreographyRepository`, `playerRegistry`).
