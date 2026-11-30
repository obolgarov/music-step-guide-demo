# tracks/track-list

The track list the user sees: all tracks as cards, with the add, rename and delete use cases
shown in it.

- `TrackListPage.svelte`: the page at `#/`. Shows the "Add a YouTube link" form
  ([add-track](../add-track/)) and a card per track.
- `TrackCard.svelte`: one track. Its title links to the track page; its "⋯" menu offers Rename
  ([rename-track](../rename-track/), in the card) and, for added tracks only, Delete
  ([delete-track](../delete-track/), with confirmation).
- `TrackList.svelte.ts`: the list as reactive state; runs the add, rename and delete use cases and
  reloads the list after each change.

Tested in `__test__/TrackListPage.integration.test.ts` with real repositories on in-memory storage
and a fake player registry.
