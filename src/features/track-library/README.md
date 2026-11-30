# Track library

The start page: the user's track list and the place to add a track from a YouTube link. Built-in
tracks are already in the list, as if the user had added them, and work like added tracks except
that they can't be deleted.

## What the user can do

- See their track list ("Your tracks"): the built-in tracks first, then the tracks they added.
  Open any track's page by its title.
- Add a track by pasting a YouTube link. The link is checked as it's pasted: a link that isn't a
  YouTube video, or a video that doesn't exist or can't be embedded, is explained and refused.
  For a playable video the title is filled in and can be changed before adding. If the video
  can't be checked (e.g. offline), the user can type a title and add it anyway.
- Rename any track from its card's "⋯" menu, right in the card.
- Delete tracks they added, from the same menu. Deleting asks for confirmation and also deletes
  the track's steps and song sections. Built-in tracks have no "Delete".

## How it fits

- Depends on: `TrackRepository` and `ChoreographyRepository` (through `useDependencies()`),
  the player registry from [playback/](../playback/) (to recognise and look up links), and
  `ActionMenu` from [shared/ui/](../../shared/ui/).
- Used by: the `/` route in [app/routes.ts](../../app/routes.ts). Track titles link to the
  [track page](../track-page/) (`#/track/<trackId>`).

## Public API

- `TrackLibraryPage`: the page component for the `/` route.

## Main files

- `TrackLibraryPage.svelte`: the page and its sections.
- `TrackLibrary.svelte.ts`: the list of tracks and the changes to it (add, rename, delete).
- `AddTrackForm.svelte`: the "Add a YouTube link" form.
- `TrackCard.svelte`: one track, with in-card renaming and delete confirmation.
