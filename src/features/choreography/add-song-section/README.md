# choreography/add-song-section

Adding a song section to a track.

- `addSongSection.ts`: the use case: adds the song section and saves the choreography
  (overlapping sections are refused). Also `proposeSongSectionTimes`, where a new section starts
  out: at the playhead, ending where the next section starts, or at the end of the track (15
  seconds later if the length isn't known yet).

Started from "+ Add section" in the [song sections bar](../song-sections/), which opens the
editor with the proposed times.
