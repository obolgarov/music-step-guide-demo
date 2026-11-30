# tracks/track-page

The page for one track at `#/track/<trackId>`: the track is played and its steps followed in the
step reel.

- `TrackPage.svelte`: the page. Loads the track, shows "Loading the track…", then the track, or
  "Track not found" (with a link back) for an unknown id.
- `loadTrackPage.ts`: loads the track, its choreography and the dance steps.
- `TrackWithSteps.svelte`: the loaded track: a back link and title, the player and its controls
  ([play-track](../play-track/)), and the choreography feature's step reel. It translates between
  media time (the playhead) and choreography time (step times): the reel gets the playhead, the
  seek bar gets a tick per step, and pressing a card seeks the player. Narrow screens pin the
  player and controls at the top with the reel below; wide screens (900px and up) put the reel in
  its own scrolling column beside the player.

Tested in `__test__/TrackPage.integration.test.ts` with real repositories and a fake player whose
time the test controls.
