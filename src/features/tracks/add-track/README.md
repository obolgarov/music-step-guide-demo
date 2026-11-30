# tracks/add-track

Adding a track from a pasted YouTube link.

- `addTrack.ts`: the use case: adds the track after the tracks already in the list.
- `AddTrackForm.svelte`: the form. The link is recognised as it's pasted (player registry); a
  link that isn't a YouTube video, or a video that doesn't exist or can't be embedded, is explained
  and refused. For a playable video the title is filled in and can be changed. If the video can't
  be checked (e.g. offline), the user types a title and can add it anyway. After adding, it offers
  a link to the new track's page.

Shown on the [track list page](../track-list/), which passes in the action that adds the track.
