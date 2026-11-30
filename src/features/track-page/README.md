# Track page

The main screen for one track. It plays the track, shows its steps in the step reel, and is
where steps and song sections are edited (there is no separate edit mode).

## What the user can do

Currently a placeholder with the final responsive layout and labelled boxes for the video,
playback controls, song sections and step reel:

- narrow screens: video, controls and song sections pinned at the top; the step reel below
- wide screens (900px and up): video, controls and song sections on the left; the step reel on
  the right, scrolling on its own

## How it fits

- Depends on: nothing yet.
- Used by: the `/track/:trackId` route in [app/routes.ts](../../app/routes.ts), which passes
  `trackId` as a prop.

## Public API

- `TrackPage`: the page component. Props: `trackId: string`.

## Main files

- `TrackPage.svelte`: the page and its layout.
