# tracks/track-page

The page for one track at `#/track/<trackId>`: the track is played and its steps followed in the
step reel.

- `TrackPage.svelte`: the page. Loads the track, shows "Loading the track…", then the track, or
  "Track not found" (with a link back) for an unknown id.
- `loadTrackPage.ts`: loads the track, its `TrackChoreography` and the dance steps.
- `TrackWithSteps.svelte`: the loaded track: a back link and title (with a "⋯" menu offering
  "Reset to default" once a built-in track's steps have been changed), the player and its
  controls ([play-track](../play-track/)) with the choreography feature's song sections bar under
  them, and its steps panel (the step reel with editing). It translates between
  media time (the playhead) and choreography time (step times): the reel gets the playhead, the
  seek bar gets a tick per step, and pressing a card seeks the player. Narrow screens pin the
  player and controls at the top with the reel below (it measures the pinned area and passes its
  height as `--pinned-height`, so the reel's header sticks just under it); wide screens (900px and up) fit the page
  exactly to the window under the app header (so the page itself doesn't scroll) and put the
  reel in its own scrolling column, the wider of the two, beside the player. The steps are the
  important part, so the video stays small: the narrower column on wide screens, and at most 20% of
  the screen's height on narrow screens.

Tested in `__test__/TrackPage.integration.test.ts` (following playback),
`__test__/TrackPageEditing.integration.test.ts` (editing steps, resetting) and
`__test__/TrackPageSongSections.integration.test.ts` (song sections) with real repositories
and a fake player whose time the test controls.
