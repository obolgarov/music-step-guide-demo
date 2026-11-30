# choreography/edit-song-section

Renaming a song section or changing its times.

- `editSongSection.ts`: the use case: changes the name, start or end and saves the
  choreography. Changes that make sections overlap, or end before they start, are refused.

Started from a chip's "Edit name and times" (in the editor) or "Set start to current time"
([song sections bar](../song-sections/)).
