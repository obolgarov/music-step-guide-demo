# choreography/song-sections

What the user sees of a track's song sections, kept apart from the steps.

- `SongSectionsBar.svelte`: a quiet row of chips, one per song section, with the current section
  highlighted. Pressing a chip jumps to the section's start; its "⋯" menu offers Jump here, Edit
  name and times, Set start to current time, and Delete. "+ Add section" opens the editor at the
  playhead. The row wraps on wide screens and scrolls sideways on narrow ones. Problems from the
  menu's changes (e.g. sections would overlap) are shown under the row.
- `SongSectionEditorSheet.svelte`: adds or edits one song section in a sheet: its name, and its
  start and end times, each with nudges and "Use current time". Shows why a change can't be made
  (e.g. overlap) without closing.

The [track page](../../tracks/track-page/) shows the bar under the playback controls (pinned with
the player on narrow screens). The step reel also shows a divider where each section starts.
