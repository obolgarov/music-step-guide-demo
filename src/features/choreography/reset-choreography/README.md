# choreography/reset-choreography

Throwing away the user's changes to a built-in track's steps and song sections.

- `resetChoreography.ts`: the use case: deletes the override and returns the default
  choreography.
- `ResetChoreographyConfirmation.svelte`: "Reset to the default steps and song sections?" with
  Reset and Cancel.

Offered by the [track page](../../tracks/track-page/)'s header menu ("Reset to default") only for
a built-in track whose choreography has been changed.
