# Music Step Guide — Development Plan

A static single-page web app that plays a music track (YouTube in v1) and shows which dance
step to do at each moment. Steps and song sections are placed on the track's timeline, can be
edited in place, and are saved in the browser.

---

## 1. Goals and non-goals

### v1 goals

- Pick a track from **your track list**, or **add your own YouTube link** (saved in localStorage).
  **Built-in tracks are defaults that are already in every track list**, as if the user had added
  them: they use the same terminology, screens and features as added tracks (they can be renamed,
  and their choreography edited), except that **built-in tracks can't be deleted**.
- While a track plays, a scrolling **step reel** shows the steps as cards with images and names.
  It follows playback, highlights the active step (with its description), and shows previous and
  upcoming steps so the user can find a spot in the song by the move they just did.
- A **catalog of dance steps** (name, image, description). Like built-in tracks, **built-in steps
  are already in the catalog** as if the user had added them: they can be edited, but not deleted.
  Users add their own steps with image links.
- **Place, edit and remove steps** at points in the track. For built-in tracks the user's changes
  **override** the defaults, are saved locally, and can be reset.
- **Named song sections** (Intro, Verse, Chorus…) as time ranges, edited separately from steps.
- **Jump to any point** in the track from a song section or a step.
- **Export and import one track's choreography** as a JSON **choreography file**, so it survives
  the browser's storage being cleared and can be moved to another browser or shared. Importing
  changes only that track's choreography; everything else stays as it is.
- Works well on a **wide desktop** screen and on a **vertical mobile** screen.
- Served as a **static site** (no server, no login).

### Not in v1, but the design leaves room for them

- Other media sources: direct audio/video URLs, local file uploads, Spotify (with login).
- Uploading step images as files instead of links.
- A beat grid (BPM and offset), snapping to beats, tap tempo, and labelling positions with counts
  ("Bar 3 · 5").
- Playback speed control and looping a song section.
- Accounts and cloud sync, and a PWA that works offline.

---

## 2. Tech stack

| Concern           | Choice                                                                      | Why                                                                                                 |
| ----------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| UI framework      | **Svelte 5** (runes)                                                        | Lightweight and fast to render; very readable components                                            |
| Language          | **TypeScript** (strict)                                                     | Models the domain explicitly and makes refactoring safe                                             |
| Build             | **Vite**                                                                    | Fast; outputs a static build                                                                        |
| Package manager   | **pnpm** (version pinned in `package.json` → `packageManager`)              | Fast, disk-efficient, strict about undeclared dependencies; one lockfile (`pnpm-lock.yaml`)         |
| Routing           | Small **hash router** (`svelte-spa-router` or ~50 lines of our own)         | Works on any static host without rewrite rules                                                      |
| Styling           | Plain CSS with **custom properties** + Svelte's per-component scoped styles | No extra dependency; easy to read                                                                   |
| Persistence       | Repository interfaces; **localStorage** is the first storage backend        | More backends (e.g. IndexedDB for files) can be added next to it, each feature using whichever fits |
| Media             | **YouTube IFrame Player API** behind a `MediaPlayer` interface              | Other sources are added as new adapters                                                             |
| Unit/domain tests | **Vitest**                                                                  | Fast; native to Vite                                                                                |
| Component tests   | **@testing-library/svelte**                                                 | Tests what the user sees                                                                            |
| End-to-end tests  | **Playwright** (desktop and mobile viewports)                               | Covers both layouts                                                                                 |
| Lint/format       | **ESLint** (+ `eslint-plugin-svelte`) and **Prettier**                      | One consistent style                                                                                |

No SvelteKit: a plain Vite and Svelte SPA keeps the setup minimal and fully static.

---

## 3. Domain model

The domain holds the business rules for the app's concepts, and nothing else: plain TypeScript,
no Svelte, no storage. There are two domains:

- **media:** what can be played (tracks, track sources, time in a track).
- **choreography:** what happens when in a track (choreographies, step placements, song
  sections) and the vocabulary they're written in (dance steps of the step catalog).

**Each domain owns its own types**, including its ids and time values, and **the domain that
uses another domain's types owns the translation** between them (section 3.3).

### 3.0 Glossary (shared vocabulary)

These words mean the same thing in conversation, in the UI, and in the code. New code should use
them, and a new concept should be added here before it is used in code. The glossary will also be
copied into the README.

| Term                     | Code name                              | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ------------------------ | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Track**                | `Track`                                | A piece of music (or video with music) that a choreography is made for. It is either built in or added by the user.                                                                                                                                                                                                                                                                                                                                                                                 |
| **Track source**         | `TrackSource`                          | Where a track's media comes from and how to play it: a YouTube video in v1; later a file URL, an uploaded file, or Spotify. (Not called `MediaSource`, to avoid confusion with the browser's built-in `MediaSource` API.)                                                                                                                                                                                                                                                                           |
| **Built-in / user**      | `origin`                               | Whether something ships with the app (static files in a feature's `data/built-in/`) or was created by the user and saved in the browser. Built-in tracks and dance steps are defaults already in every user's track list and step catalog and behave like added ones (rename a track, edit its choreography, edit a dance step), except that they can't be deleted. The UI doesn't label them as built in. The built-in files never change: the user's changes are saved separately in the browser. |
| **Default choreography** | `features/choreography/data/built-in/` | The built-in choreography for a built-in track. It is shown unless the user has an override.                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Dance step**           | `DanceStep`                            | An entry in the step catalog: a move with a name, an image and a description. It is not tied to any track.                                                                                                                                                                                                                                                                                                                                                                                          |
| **Step catalog**         | `features/step-catalog`                | The collection of all dance steps, built-in and user-added. Its concepts (`DanceStep`, `ImageSource`) are part of the choreography domain.                                                                                                                                                                                                                                                                                                                                                          |
| **Step image**           | `ImageSource`                          | Where a dance step's image comes from: an image link in v1, an uploaded file later.                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Step placement**       | `StepPlacement`                        | A point in a track where a step starts ("Turn at 0:18"), usually with a dance step chosen. The same dance step can be placed many times.                                                                                                                                                                                                                                                                                                                                                            |
| **Unnamed step**         | `StepPlacement` without `danceStepId`  | A step placement with no dance step chosen: just a marked point in the track. Its time is shown as its title.                                                                                                                                                                                                                                                                                                                                                                                       |
| **Song section**         | `SongSection`                          | A named part of the song's structure with a start and end time: Intro, Verse 1, Chorus… It describes the music, not the dance.                                                                                                                                                                                                                                                                                                                                                                      |
| **Choreography**         | `Choreography`                         | Everything planned for one track: its step placements and its song sections. There is one per track.                                                                                                                                                                                                                                                                                                                                                                                                |
| **Override**             | (stored by `ChoreographyRepository`)   | The user's edited copy of a built-in track's choreography. "Reset to default" deletes it.                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Active step**          | `activeStepAt(time)`                   | The most recently started step placement: the last one at or before the current time. Steps have no duration, so this does not mean the step is still being danced.                                                                                                                                                                                                                                                                                                                                 |
| **Next step**            | `nextStepAfter(time)`                  | The upcoming step placement, shown with a countdown.                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Step reel**            | `StepReel`                             | The scrolling sequence of step cards on the track page. It follows playback and is used to browse and jump.                                                                                                                                                                                                                                                                                                                                                                                         |
| **Step card**            | `StepCard`                             | One step placement shown in the step reel: the dance step's image, name and time. It is styled as past, active or upcoming.                                                                                                                                                                                                                                                                                                                                                                         |
| **Step editor**          | `StepEditorSheet`                      | The sheet for adding or editing one step placement: its dance step (or none), start time and note.                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Steps panel**          | `StepsPanel`                           | What the track page shows for a track's steps: the step reel with its editing actions and the step editor.                                                                                                                                                                                                                                                                                                                                                                                          |
| **Song sections bar**    | `SongSectionsBar`                      | The row of chips on the track page, one per song section, with the current one highlighted; used to jump to and edit song sections.                                                                                                                                                                                                                                                                                                                                                                 |
| **Choreography file**    | `ChoreographyFile`                     | A JSON file holding one track's choreography: the track (title and track source), its song sections and steps, and the dance steps it uses, so it can be imported into a browser that doesn't have them. Exported from the track page and imported from the track library. Importing it changes only that track's choreography.                                                                                                                                                                     |
| **Playhead**             | `currentTime`                          | The current playback position in the track.                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Track page**           | `TrackPage`                            | The main screen for one track (the page at `#/track/<trackId>`): it plays the track, shows the step reel, and allows editing steps and song sections.                                                                                                                                                                                                                                                                                                                                               |
| **App layout**           | `AppLayout`                            | The frame around every page: the app header, main navigation, and the area the current page renders into. Each page arranges its own content inside it.                                                                                                                                                                                                                                                                                                                                             |
| **Media player**         | `MediaPlayer`                          | The interface for playing, pausing and seeking any track source. Each kind of track source has its own implementation (adapter).                                                                                                                                                                                                                                                                                                                                                                    |
| **Playback**             | `Playback`                             | The playback of one track as reactive state for the UI: status, playhead (`currentTime`), duration, and play/pause/seek. Works the same for every kind of track source.                                                                                                                                                                                                                                                                                                                             |
| **Player registry**      | `PlayerRegistry`                       | The supported kinds of track source: recognises pasted links and creates the right media player for a track source.                                                                                                                                                                                                                                                                                                                                                                                 |
| **Seconds / step time**  | `Seconds`, `StepTime`                  | Time in seconds from the start of a track: `Seconds` in the media domain, `StepTime` in the choreography domain, converted by translations.                                                                                                                                                                                                                                                                                                                                                         |
| **Beat grid** (later)    | `BeatGrid`                             | A track's optional BPM, first-beat offset and beats per bar. Used only to snap and label times while editing.                                                                                                                                                                                                                                                                                                                                                                                       |
| **Domain**               | `domain/<name>/`                       | The business rules for a set of concepts, in plain TypeScript (no Svelte, no storage). There are two: media and choreography. Each owns its own types.                                                                                                                                                                                                                                                                                                                                              |
| **Translation**          | `domain/<name>/from<Other>.ts`         | Functions in a domain that convert another domain's types to its own and back, e.g. `stepTimeFromMedia`.                                                                                                                                                                                                                                                                                                                                                                                            |
| **Feature**              | `features/<name>/`                     | A system of what the app can do, e.g. tracks (the track list, adding, renaming, deleting and playing tracks). It is made of use cases and the views, state and data access they need.                                                                                                                                                                                                                                                                                                               |
| **Use case**             | `features/<feature>/<use-case>/`       | One thing the user can do inside a feature, e.g. add a track. Each has its own folder with its logic, views and state.                                                                                                                                                                                                                                                                                                                                                                              |
| **View**                 | any `.svelte` file                     | A Svelte component. Names like `XxxPage`, `XxxCard` or `XxxList` describe what it was built for, not what it must be: any view can be reused elsewhere.                                                                                                                                                                                                                                                                                                                                             |
| **Page**                 | the route table in `app/routes.ts`     | A view the router shows for a URL. Only the route table makes a view a page.                                                                                                                                                                                                                                                                                                                                                                                                                        |

### 3.1 Media: what can be played (`domain/media/`)

```ts
type TrackId = string;
/** Seconds from the start of a track. The unit of time for playback. */
type Seconds = number;

/** A discriminated union: a new kind of source is a new variant (plus a player adapter). */
type TrackSource = { kind: 'youtube'; videoId: string };

interface Track {
  id: TrackId;
  title: string;
  source: TrackSource;
  origin: 'built-in' | 'user';
}
```

### 3.2 Choreography: what happens when in a track (`domain/choreography/`)

```ts
type TrackId = string;         // choreography's own name for "the track this is for"
type PlacementId = string;
type SongSectionId = string;
type DanceStepId = string;
/** Seconds from the start of the track. */
type StepTime = number;

/** An entry in the step catalog. */
interface DanceStep {
  id: DanceStepId;
  name: string;
  description: string;
  image: ImageSource;          // { kind: 'url'; url: string }
  origin: 'built-in' | 'user';
}

interface StepPlacement {
  id: PlacementId;
  at: StepTime;
  danceStepId?: DanceStepId;   // empty for an unnamed step (a marker to fill in later)
  note?: string;               // e.g. "start on left foot"
}

interface SongSection {
  id: SongSectionId;
  name: string;                // "Intro", "Verse 1", "Chorus"…
  start: StepTime;
  end: StepTime;
}

// The aggregate root: one per track.
class Choreography {
  readonly trackId: TrackId;
  // Rules: steps are sorted by time, song sections are sorted, named and don't overlap,
  // and all times are >= 0.
  addStep({ at, danceStepId?, note? }): Choreography
  updateStep(placementId, { at?, danceStepId?, note? }): Choreography  // danceStepId: undefined → unnamed
  removeStep(placementId): Choreography
  addSongSection({ name, start, end }): Choreography
  updateSongSection(songSectionId, changes): Choreography
  removeSongSection(songSectionId): Choreography
  activeStepAt(time): StepPlacement | undefined      // the last step with at <= time
  nextStepAfter(time): StepPlacement | undefined
  songSectionAt(time): SongSection | undefined
}
```

Design decisions:

- **A step placement has only a start time, not a duration.** Users mark where a step starts and
  never enter how long it takes. Gaps between steps are normal.
- **A step placement doesn't need a dance step.** A user can mark a point in the track without
  choosing a step (an _unnamed step_) and fill it in later, or leave it as a plain marker. It is
  still a step placement, so jumping, moving, editing and the reel all work the same way.
- **Time is always stored in seconds** (`Seconds` in media, `StepTime` in choreography). The
  beat grid added later is only an editing aid (for snapping and count labels) and does not
  change how steps are stored.
- **Immutable updates.** Each method returns a new `Choreography`. This makes Svelte's reactivity
  predictable and keeps undo easy to add later.
- **Overrides are saved as a whole copy.** When a user edits a built-in track, the full edited
  choreography is saved under that track's id. Loading reads "user copy if one exists, otherwise
  the built-in default". "Reset to default" deletes the user copy. This is far simpler than
  merging diffs, and the data is small.

### 3.3 Translations between domains

A domain never uses another domain's types directly in its rules. Where two domains meet, the
domain that depends on the other has a translation file that converts between the two:

```ts
// domain/choreography/fromMedia.ts
import type { Seconds, TrackId as MediaTrackId } from '@/domain/media';

export const stepTimeFromMedia = (time: Seconds): StepTime => time;
export const stepTimeToMedia = (time: StepTime): Seconds => time;
export const trackIdFromMedia = (trackId: MediaTrackId): TrackId => trackId;
```

- **Choreography translates, media doesn't know choreography exists.** The translations live in
  `fromMedia.ts` inside `domain/choreography/`.
- **Translations are used wherever values cross the boundary**, e.g. when the step reel compares
  the playhead (`Seconds`) with step times (`StepTime`).
- **While both sides use the same underlying type**, a translation is one line and nothing
  conflicts. **If one side changes** (say `StepTime` becomes a string), every crossing without a
  translation stops compiling, and the fix is in the translation file.
- **Ids are plain type aliases owned by their domain** (`type TrackId = string`), not branded
  types: the names keep the code readable, and the translations keep the boundary explicit.
- A lint rule allows a domain to import another domain **only in its translation files**.

---

## 4. Architecture

### 4.1 Principles

- **Architecture at the root, what the app does inside.** The top-level folders are architectural
  layers (`app`, `domain`, `features`, `infrastructure`, `shared`). Inside them, code is grouped by
  what the app does (domains, features, use cases), so the root never turns into a list of
  everything the app can do.
- **Vertical slices inside features.** A feature is split into use cases. Each use case folder
  holds everything for that one thing the user does: its logic, views, state and tests.
- **Framework-free domain.** Business rules live in `domain/` with no Svelte and no storage.
- **Infrastructure knows nothing about features.** It holds generic technical pieces (storage,
  media players) that any feature can use.
- **Ports and adapters only where variation is real.** `MediaPlayer` and the storage backends sit
  behind interfaces, because each will get more implementations. Everything else stays concrete.
- **Readability over purity.** No layering for the sake of layering.
- **Every directory explains itself in a `README.md`.** See section 4.5.

### 4.2 Folder structure

```
src/
  main.ts                         starts the app
  app/                            startup and everything that ties the app together
    App.svelte                      provides dependencies, renders the current page in the app layout
    routes.ts                       the route table: URL patterns → views (this is what makes pages)
    createDependencies.ts           the composition root: repositories, storage, player registry,
                                    and featureContexts() (each feature's dependencies)
    router/                         hash router: matchRoute() and the current hash path
    layout/AppLayout.svelte         the app layout: header, main navigation, page content area
    styles/                         design tokens and global CSS

  domain/                         business rules only (section 3)
    media/                          Track, TrackId, TrackSource, Seconds
    choreography/                   Choreography, StepPlacement, SongSection, DanceStep, ImageSource,
                                    and fromMedia.ts (translations from media)

  features/                       what the app can do
    tracks/                         the user's track list, adding, renaming, deleting and playing tracks
      track-list/                     TrackListPage, TrackCard, the TrackList state
      add-track/                      AddTrackForm, addTrack
      rename-track/                   in-card rename view, renameTrack
      delete-track/                   delete confirmation, deleteTrack (also deletes its choreography)
      play-track/                     Playback state, PlayerHost, PlaybackControls (seek bar with step ticks)
      track-page/                     TrackPage, TrackWithSteps: play-track + choreography's step reel
      data/                           TrackRepository, built-in/tracks.json
      dependencies.ts                 what this feature needs (TracksDependencies)
      index.ts                        public API
    choreography/                   following and editing what happens when in a track
      steps-panel/                    StepsPanel: the step reel with its editing actions
      step-reel/                      StepReel, StepCard, stepReelItems
      step-editor/                    StepEditorSheet, StepPicker
      add-step/, edit-step/,          the step use cases: addStep, editStep,
      move-step/, delete-step/          moveStep, deleteStep
      reset-choreography/             resetChoreography, ResetChoreographyConfirmation
      track-choreography/             TrackChoreography: the state the above share; saves every change
      song-sections/                  SongSectionsBar (chips), SongSectionEditorSheet
      add-song-section/,              the song section use cases: addSongSection,
      edit-song-section/,               editSongSection, deleteSongSection
      delete-song-section/
      data/                           ChoreographyRepository, built-in/ default choreographies
      index.ts                        (dependencies.ts added once its views need dependencies)
    step-catalog/                   browsing and managing dance steps
      catalog/                        CatalogPage, DanceStepCard, the StepCatalog state
      dance-step-editor/              DanceStepEditorSheet (with image preview)
      add-dance-step/,                the dance step use cases: addDanceStep, editDanceStep,
      edit-dance-step/,                 deleteDanceStep (+ findDanceStepUsage,
      delete-dance-step/                DeleteDanceStepConfirmation)
      data/                           DanceStepRepository, built-in/dance-steps.json
      dependencies.ts                 incl. TrackLister: a narrow port, so it never imports tracks
      index.ts

  infrastructure/                 generic technical pieces; no feature knowledge
    storage/                        KeyValueStore, localStorage and in-memory backends, migrations
    media-players/                  MediaPlayer, TrackSourceAdapter, PlayerRegistry, youtube/

  shared/                         generic helpers used anywhere
    ui/                             ActionMenu, Button, TextField, Sheet, …
    paths.ts                        page paths, e.g. trackPagePath(trackId), and linkTo(path)
    formatTime.ts
    dataChecks.ts                   helpers for checking unknown data (used by each feature's data/)
    defineDependencies.ts           how a feature declares the dependencies it needs

  test-support/                   test helpers: fakes, renderWithDependencies, test setup

public/
  built-in/step-images/           images for the built-in dance steps
```

### 4.2.1 Inside a feature

A feature is a folder of **use cases**, plus what they share:

- **A use case folder** (`add-track/`) holds everything for one thing the user can do: the use
  case function (`addTrack.ts`), its views (`AddTrackForm.svelte`), any state it needs, and its
  tests in `__test__/`. Use cases are named verb–noun.
- **Some folders are about what the user sees rather than one action** (`track-list/`,
  `step-reel/`): the views and state several use cases appear in. They are named after what they
  show. `TrackCard` lives in `track-list/` and shows the rename and delete use cases' views.
- **`data/`** holds the feature's repository (`TrackRepository.ts`), its data checking
  (`parseTrack.ts`), and its built-in data files with their loader (`built-in/`,
  `loadBuiltInTracks.ts`).
- **`dependencies.ts`** declares what the feature needs from the outside (repositories, the
  player registry): an interface plus `defineDependencies()` from `shared/`. Views read them with
  `tracksDependencies.use()`; the composition root in `app/` provides them (`featureContexts()`).
- **`index.ts`** is the feature's public API: views the route table or other features use, use
  cases, and data access other features need.
- **Small features may start flat** (all files in the feature folder) and move to use case folders
  once they have more than a handful of files.

### 4.2.2 Views and pages

- **Every Svelte file is a view.** A feature can have any number of views of any kind.
- **A page is defined by the router:** `app/routes.ts` maps each URL pattern to a view from a
  feature's `index.ts`. Naming a view `XxxPage` only says it was built to be a page. It can be
  reused elsewhere, e.g. as a section of another page, without renaming.
- Page paths are built with helpers in `shared/paths.ts`, so links never spell out URLs by hand.

### 4.2.3 Import rules (enforced by ESLint)

1. **Imports point down:** `app` → `features` → `infrastructure` → `domain`; any layer may use
   `shared`, and `shared` uses nothing app-specific.
2. **Inside a feature,** use cases may use each other, `data/` and `dependencies.ts` with relative
   imports.
3. **Between features,** only through the other feature's `index.ts`, and never in a cycle. For
   example `tracks` uses choreography's step reel (on the track page) and repository (to delete a
   track's choreography); `choreography` never imports `tracks` and gets the playhead through props.
   (The "no cycles" part is checked in review; the other rules are checked by ESLint.)
4. **Between domains,** only in translation files (section 3.3).
5. **Infrastructure** may use `domain` and `shared`, never `features`.

Adding something new usually means adding a use case folder to an existing feature, or a new
feature folder; existing code rarely changes.

### 4.3 The media player abstraction

```ts
interface MediaPlayer {
  mount(container: HTMLElement, source: TrackSource): Promise<void>; // resolves when ready
  play(): void;
  pause(): void;
  seekTo(time: Seconds): void;
  getDuration(): Seconds | undefined;
  onStatusChange(listener: (status: PlaybackStatus) => void): Unsubscribe;
  onTimeChange(listener: (time: Seconds) => void): Unsubscribe; // while playing, and after seeking
  destroy(): void;
}

type PlaybackStatus =
  | { kind: 'loading' }
  | { kind: 'paused' }
  | { kind: 'playing' }
  | { kind: 'ended' }
  | { kind: 'error'; message: string };

interface TrackSourceAdapter {
  kind: TrackSource['kind'];
  parseLink(link: string): TrackSource | undefined; // e.g. a youtube.com or youtu.be URL
  lookUpTrack(source: TrackSource): Promise<TrackLookupResult>; // playable? and its title
  createPlayer(): MediaPlayer;
}

type TrackLookupResult =
  | { kind: 'found'; title: string }
  | { kind: 'unavailable'; reason: string } // doesn't exist, or can't be embedded
  | { kind: 'unknown' }; // the lookup failed (e.g. offline); the user can still add it
```

- `PlayerRegistry` holds the adapters. "Add a link" asks each adapter to parse the input, and the
  first match wins; `createPlayer(source)` picks the adapter for the source's kind. Supporting a
  new kind of track source means writing one adapter and registering it. No other code changes.
- Every player reports time changes itself (`onTimeChange`). YouTube's API has no time event, so
  the YouTube adapter reads the current time every 100 ms while playing (and once after seeking).
  Other adapters can use real media events behind the same interface.
- `Playback` wraps a `MediaPlayer` as reactive state for the UI (`status`, `currentTime`,
  `duration`, `isPlaying`, plus `play`/`pause`/`togglePlay`/`seekTo`). `PlayerHost.svelte` shows its
  player on the page.
- **Where it lives:** `MediaPlayer`, `TrackSourceAdapter`, `PlayerRegistry` and the YouTube adapter
  are in `infrastructure/media-players/` (generic: they play any `TrackSource`). `Playback` and
  `PlayerHost` are in `features/tracks/play-track/`.
- `FakeMediaPlayer` (in `src/test-support/`) implements `MediaPlayer` for tests: it plays nothing
  and the test controls time and events.

### 4.4 Persistence

Persistence is **not one single mechanism**. The app can have several storage backends side by
side, and each kind of data uses whichever backend suits it. **localStorage is the first backend**
and covers all v1 data. Other backends, such as IndexedDB, are added when a feature needs them.
They are added alongside localStorage, not as a replacement for it.

How it fits together:

- **Each feature owns the repository for its data,** in its `data/` folder
  (`features/tracks/data/TrackRepository.ts`). Use cases depend on repositories, never on a
  storage technology; the UI and the domain don't know where the data lives. Another feature
  that needs the data uses the repository through the owning feature's `index.ts`.
- **Repositories depend on small storage interfaces**, one per _kind_ of storage need:
  - `KeyValueStore`: small JSON records (tracks, steps, choreographies). Implemented in v1 by
    `LocalStorageKeyValueStore`, plus an in-memory version for tests.
  - Later, `BlobStore`: large binary files (uploaded audio, step images). Implemented by an
    IndexedDB backend when file uploads are built. localStorage is a poor fit for these because
    of its ~5 MB limit and because it only stores strings.
- **`app/createDependencies.ts` decides which backend each repository uses.** Changing or adding a
  backend for one kind of data is a change there, and features don't notice.
- **Repository and store interfaces are async (`Promise`-based) from the start**, even though
  localStorage is synchronous. That way an asynchronous backend like IndexedDB can be added later
  without changing any callers.

localStorage details for v1:

- One key per kind of data, all with the prefix `music-step-guide.`:
  `userTracks`, `builtInTrackTitles` (new titles the user gave built-in tracks), `userDanceSteps`,
  `builtInDanceStepChanges` (the user's edits of built-in dance steps), `choreography.<trackId>`,
  and `schemaVersion`.
- At startup, `migrateToCurrentSchema` reads the stored `schemaVersion` and runs any pending
  migrations, so the data format can change safely between releases. Migrations work through the
  `KeyValueStore` interface, so the same migrations run on every backend.
- Stored data is checked when it is read (it may be old, hand-edited or corrupted). A broken item
  in a list is skipped and logged rather than losing the whole list.
- Repositories combine **built-in data** (read-only JSON files in their feature's
  `data/built-in/`) with **user data** from their storage backend.
- If localStorage is full or unavailable, show a friendly message and keep working in memory.
- **Choreography files** (section 5.6) are a separate format from what is stored, with their own
  format version, so the storage shape can change without breaking files people have saved. They
  are written and read through the repositories, never by copying storage keys. A file from a
  newer version of the app than the one running is refused.

### 4.5 A README in every directory

Every directory under `src/` (except `__test__/` folders) has a `README.md` that explains what
the directory is for and how it fits with the rest of the app. The most important ones are the
features and use cases: someone opening `src/features/tracks/` should understand what the
feature does, what it depends on, and what uses it, without reading the code first.

- **Written by LLMs, read by people.** Coding agents (such as Claude Code) create a directory's
  README when they create the directory, and update it in the same change whenever the
  directory's purpose, contents or connections change. People read them to understand the code
  and its context wherever they are. The instruction for agents lives in `CLAUDE.md`.
- **Short and factual.** A README describes what is there now, not plans or history. It names
  the main files and links to related directories and the glossary, instead of repeating code.
- **Checked by a test.** An architecture test fails when a directory under `src/` has no
  `README.md`.

A feature README uses these sections:

```markdown
# Feature name

What the feature is for, in one or two sentences, in the glossary's words.

## Use cases

Each use case folder with one line on what the user can do with it, and the folders for what
the user sees (e.g. track-list/).

## How it fits

Depends on: (domain modules, infrastructure, other features)
Used by: (routes, other features)

## Public API

What `index.ts` exports, and what each export is for.
```

A use case README says what the user can do, which views and state it has, and what it uses.
Other directories need only a short description of their purpose, their main files, and how
they are used.

---

## 5. UX design

### 5.1 One screen: practise and edit together

There is no separate edit mode. The track page always shows the playback view, and
editing is reached through small, unobtrusive **⋯ action menus** wherever they make sense:

| Where                        | Menu items                                                                                                                   |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| A step card in the step reel | **Jump here**, **Edit this step**, **Move to current time**, **Add step after**, **Delete**                                  |
| Step reel header             | **+ Add step at 0:42** (at the playhead)                                                                                     |
| A song section chip          | **Jump here**, **Rename / edit times**, **Set start to current time**, **Delete**                                            |
| Song section strip           | **+ Add song section here**                                                                                                  |
| Track header                 | **Rename**, **Export choreography**, **Reset to default** (built-in tracks with an override), **Delete** (added tracks only) |

Tapping or clicking a step card itself (not its ⋯ menu) jumps to that step. Jumping is the most
common action, so it needs no menu.

"Edit this step" and "Add step here" open a **step editor**: a dialog on desktop, a bottom sheet
on mobile. It has a step picker with search (choosing a step is optional, so "No step" leaves it
unnamed), a time field with ±0.1 s / ±1 s nudge buttons and a "use current time" button, and an
optional note.

### 5.2 The step reel

The heart of the track page is the **step reel**: a scrolling sequence of **step cards**, one per
step placement, in time order. Every card shows the dance step's **image and name**, with its
**start time in small text under the name**, so the user can _see_ the previous and upcoming moves
instead of reading a list of names. That makes it easy to find a spot in the song by recognising
the move you just did: scroll to its card and tap it to jump there.

```
        ┌──────────────────────────┐
        │ ┌──────┐  Basic          │   ← previous steps: smaller, dimmed
        │ │ img  │  0:04           │      (time: small, muted, under the name)
        │ └──────┘                 │
        └──────────────────────────┘
  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
  ┃ ┌────────────┐  Turn              ⋯  ┃   ← active step: larger, highlighted,
  ┃ │            │  0:12                ┃      shows the description
  ┃ │   image    │  Pivot on the right  ┃
  ┃ │            │  foot, half turn…    ┃
  ┃ └────────────┘                      ┃
  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
        ┌──────────────────────────┐
        │ ┌──────┐  Side step      │   ← next step with countdown
        │ │ img  │  0:18 · in 3s   │
        │ └──────┘                 │
        └──────────────────────────┘
        ┌──────────────────────────┐
        │ ┌ ─ ─ ┐                  │   ← unnamed step: the time takes the name's place,
        │   ◇      0:24            │      in the same font and size; a dashed placeholder
        │ └ ─ ─ ┘                  │      replaces the image
        └──────────────────────────┘
        ┌──────────────────────────┐
        │ ┌──────┐  Spin           │   ← later steps
        │ │ img  │  0:31           │
        │ └──────┘                 │
        └──────────────────────────┘
```

Card text:

- **Named step:** the name is the title. The time sits under it in smaller, muted text, using
  tabular (fixed-width) digits so times line up from card to card. The next card adds the
  countdown on the same line ("0:18 · in 3s").
- **Unnamed step** (a step placement with no dance step chosen, see 3.3): the **time becomes the
  title**, in the same font, size and weight as a name, so the card doesn't look empty or broken.
  The image area shows a quiet dashed placeholder (not a "broken image" icon), and the card keeps
  the same size as the others so the reel's rhythm stays even. If the step has a note, the note is
  shown where a description would be.

Behaviour:

- **The active card is shown by its highlight alone** (larger, with an accent border); there's no
  "Now" label. Screen readers hear "now" in the card's name and in a live announcement.
- **Steps only have a start time.** "Active" means "the most recently started step"; it does not
  mean the step lasts until the next one. There is often a pause before the next step, so the
  reel shows **no progress bar or duration** for the active step, since that would wrongly
  suggest the step fills the gap.
- **Follows playback.** While the track plays, the reel scrolls smoothly so the active card stays
  in view. On wide screens only the reel's own column scrolls, keeping the card in its upper third
  so more upcoming steps than past steps are visible; on narrow screens the page scrolls under the
  pinned player, keeping the card in the middle. The scroll is instant when
  `prefers-reduced-motion` is set.
- **"+ Add step" is always reachable.** The reel's header ("Steps" and "+ Add step at …") stays in
  view while scrolling: at the top of the reel's column on wide screens, just under the pinned
  player on narrow screens.
- **Free scrolling.** As soon as the user scrolls the reel themselves, it stops following, so they
  can browse without it jumping back. A **"Back to current step"** button appears; tapping it, or
  jumping to a card, turns following back on.
- **Tap a card to jump** to that step's time. If the track is paused, it stays paused, so the user
  can line up before pressing play.
- **Song section dividers.** A thin labelled divider ("Chorus") is drawn between cards where a song
  section starts. This helps orientation in the reel. Song sections are still _edited_ only in
  their own strip (see 5.3).
- **Each card has a ⋯ menu** for editing (see 5.1). Cards keep a fixed size per state (past,
  active, upcoming) so the reel doesn't jump around while scrolling.
- **Empty state.** A track with no steps shows a short hint and the "+ Add step at …" button.
- Images are lazy-loaded, and a missing or broken image falls back to a placeholder with the step
  name.

### 5.3 Song sections are kept apart from steps

Song sections have their **own row of chips** under the playback controls, positioned separately
from the step reel, so the user does not confuse the song's structure with the dance steps:

- One quiet chip per song section, with the current section highlighted while the track plays.
  Pressing a chip jumps to its start; its "⋯" menu edits it. "+ Add section" adds one at the
  playhead.
- Wide screens: the chips wrap onto more rows. Narrow screens: one row that scrolls sideways,
  pinned with the player.
- (The plan first described blocks sized by duration on wide screens. Chips were chosen instead:
  short sections would make blocks too small for a name and a menu, and one quiet design suits
  both screen sizes.)

### 5.4 Desktop layout (wide)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ◀ Library    Song Title                                  ⋯ (reset / rename)  │
├────────────────────────────────────────────┬─────────────────────────────────┤
│                                            │ STEPS        + Add step at 0:42 │
│                                            │   ┌─────┐ 0:04 Basic            │
│              YouTube video                 │   └─────┘                       │
│                                            │ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓ │
│                                            │ ┃┌───────┐ 0:12            ⋯ ┃ │
│                                            │ ┃│ image │ Turn               ┃ │
├────────────────────────────────────────────┤ ┃└───────┘ Pivot on the…     ┃ │
│ ▶  0:42 / 3:15  ▕▔▔▔▔▔▔█▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▏     │ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛ │
│                   (ticks mark each step)   │   ┌─────┐ 0:18 Side · in 3s     │
├────────────────────────────────────────────┤   └─────┘                       │
│ SONG SECTIONS                              │ ── Chorus ───────────────────── │
│ [Intro ][  Verse 1  ][ Chorus  ][Verse 2]+ │   ┌─────┐ 0:31 Spin             │
│                                            │   └─────┘                ↓      │
└────────────────────────────────────────────┴─────────────────────────────────┘
```

- The steps are the important part, so the video stays small. The left column (the narrower one,
  2 : 3) holds the media, the playback controls (with a seek bar whose small ticks mark each step)
  and the song section strip.
- The right column (the wider one) is the step reel at full height, scrolling on its own. The page
  exactly fills the window under the app header, so only the reel scrolls.
- The layout uses CSS Grid; very wide screens add space around the layout rather than stretching
  it.

### 5.5 Mobile layout (vertical)

```
┌─────────────────────────┐
│ ◀  Song Title        ⋯  │
├─────────────────────────┤
│      YouTube video      │  ← stays at the top
│ ▶ 0:42 / 3:15  ▕▔▔█▔▔▏  │     (with the controls)
│ [Intro][Verse][Chorus]+ │  ← song section chips (scroll sideways)
├─────────────────────────┤
│ STEPS  + Add at 0:42    │
│  ┌────┐ 0:04 Basic      │
│  └────┘                 │
│┏━━━━━━━━━━━━━━━━━━━━━━━┓│
│┃┌──────┐ 0:12        ⋯ ┃│  ← step reel scrolls underneath
│┃│ img  │ Turn          ┃│
│┃└──────┘ Pivot on the… ┃│
│┗━━━━━━━━━━━━━━━━━━━━━━━┛│
│  ┌────┐ 0:18 Side · 3s  │
│  └────┘                 │
└─────────────────────────┘
```

- The video, controls and song section chips stay pinned at the top. The step reel fills the rest
  of the screen and scrolls underneath them.
- The video takes at most 20% of the screen's height (narrower and centred, still 16:9), so most
  of the screen is the step list.
- Touch targets are at least 44 px. Menus and editors open as bottom sheets.

### 5.6 Other screens

- **Track library** (`#/`): an "Add a YouTube link" form, then "Your tracks": one list of track
  cards, starting with the built-in tracks (as if they had been added first) followed by added
  tracks. The form recognises the link as it's pasted and looks the video up through YouTube's
  oEmbed endpoint: a missing or non-embeddable video is refused with the reason, a playable one
  gets its title filled in (editable), and if the lookup fails the user types a title. Every card
  has a "⋯" menu to rename the track (in the card); added tracks can also be deleted (with
  confirmation, which also deletes the track's choreography). Built-in tracks can't be deleted.
- **Step catalog** (`#/catalog`): a searchable grid of all steps, built-in ones first, in one list
  that doesn't tell them apart. Steps can be added and edited (name, description, image URL with a
  preview); added steps can also be deleted. Built-in steps can't be deleted.

- **Choreography files:**
  - **Export:** "Export choreography" in the track page's header menu downloads the track's
    choreography file, named after the track (`sexteto-mayor-danzarin.choreography.json`). For a
    built-in track it holds the user's override if there is one, otherwise the default.
  - **Import:** "Import choreography" on the track library opens a file picker. The file is
    checked, then the track it belongs to is found by its track source (the same YouTube video):
    - If the track is already in the track list, a confirmation names it and says its current
      choreography will be replaced ("Replace the steps and song sections of “Danzarín”?"). For a
      built-in track the import becomes its override, so "Reset to default" still works.
    - If not, the track is added to the track list with the imported choreography.
    - Dance steps the choreography uses are matched by id. One the catalog already has is used as
      it is; a missing one is added to the step catalog.
    - Afterwards the track page opens. Nothing else changes: other tracks, their choreographies
      and the rest of the step catalog stay as they were.
  - A file that isn't a choreography file, or is from a newer version of the app, is refused with
    the reason, and nothing changes.

### 5.7 Accessibility

- Every action can be done with the keyboard. Planned shortcuts: Space (play/pause), ←/→ (seek),
  `A` (add step at the playhead).
- The step reel is a list (`<ol>`) of step cards that can be reached with Tab. Enter on a card
  jumps to it.
- A visually hidden `aria-live="polite"` region announces the name of each new active step.
- Colour contrast meets WCAG AA. `prefers-reduced-motion` and the dark/light colour scheme are
  respected.

---

## 6. Development phases

Each phase ends with working, tested software.

### Phase 0: Project setup

- Scaffold Vite + Svelte 5 + TypeScript (strict) using **pnpm**, with the pnpm version pinned in
  `package.json`. Set up ESLint, Prettier, Vitest, Testing Library and Playwright.
- Create the folder structure above with an ESLint rule for slice boundaries.
- Add design tokens and a base layout with breakpoints.
- Add a hash router with placeholder pages.
- Set up CI (GitHub Actions, using `pnpm install --frozen-lockfile`): lint, type-check, unit
  tests, build, end-to-end tests.
- Write a README covering how to run the app, the architecture overview, and how to add a
  feature.

### Phase 1: Domain core and persistence

- Domain types, `Choreography` with its invariants, and the time helpers, all with full unit
  tests.
- The async `KeyValueStore` interface, the localStorage backend (with versioning and migrations),
  the in-memory backend, and the three repositories, with tests. Storage contract tests run
  against both backends (section 7.3).
- `createDependencies()` in `app/dependencies.ts`, passed to pages through Svelte context, plus a
  `renderWithDependencies()` test helper.
- Split Vitest into unit and integration projects (`pnpm test:unit`, `pnpm test:integration`).
- A `README.md` in every directory under `src/`, a `CLAUDE.md` instructing agents to keep them up
  to date, and an architecture test that checks every directory has one (section 4.5).
- Built-in data in `src/built-in/`: 2–3 tracks, 8–12 dance steps with images, and a default
  choreography for each track.

### Phase 2: Playback

- The `MediaPlayer` interface, the player registry, the YouTube adapter and the link parser
  (supports `youtube.com/watch`, `youtu.be`, `shorts` and `embed` URLs).
- `PlayerHost.svelte` and `playbackState` (play/pause/seek/current time, with polling).
- `FakeMediaPlayer` (with controllable time) and a fake player registry for tests, used by
  default in `createTestDependencies()`.
- Adapter integration tests for the YouTube adapter against a stub of the YouTube IFrame API.

### Phase 3: Track library

- One track list, built-in tracks first as if already added. Add a YouTube link (validate it,
  fetch the title, save it). Rename any track (a built-in track's new title is saved in the
  browser); delete added tracks, which also deletes their choreography. Built-in tracks can't be
  deleted.
- The shared `ActionMenu` ("⋯" menu) in `src/shared/ui/`, first needed here.

### Restructure (between phases 3 and 4) — done

Move the existing code to the architecture in section 4.2 before the track page is built. Behaviour
stays the same; tests move with their code and must all pass.

- Domains: `domain/media/` (was `media/`), `domain/choreography/` (absorbs `catalog/`), with
  domain-owned id and time types (no branded types), `fromMedia.ts` translations, and
  `domain/shared/` removed (`formatTime` to `shared/`, `Origin` next to the types that use it).
- Features: `features/tracks/` with `track-list/`, `add-track/`, `rename-track/`, `delete-track/`,
  `play-track/`, `track-page/` (placeholder) and `data/`; `features/choreography/data/`;
  `features/step-catalog/` with `catalog/` (placeholder) and `data/`; the temporary playback test
  page inside `features/tracks/`.
- Infrastructure: only `storage/` and `media-players/`; repositories and built-in data move into
  their features' `data/`.
- App: `createDependencies.ts`; each feature's `dependencies.ts`; `NotFoundPage` stays in `app/`.
- Shared: `paths.ts`, `formatTime.ts`, `ui/Button.svelte`, `ui/TextField.svelte`, and a
  `.visually-hidden` utility in the global CSS, replacing the duplicated styles.
- ESLint rules for section 4.2.3, and READMEs, `CLAUDE.md` and the project README updated.

### Phase 4: Track page (playback view) — done

- Load the track and its choreography.
- Remove the temporary playback test page (its folder, route and nav link).
- The step reel: step cards with images, the active card highlighted with its description, the
  next card with a countdown, following playback, free scrolling with "Back to
  current step", and song section dividers.
- Tap a card to jump (a paused track stays paused). Playback controls: play/pause, the time, and
  a seek bar with a tick for each step.
- The first feature integration test: render the track page with real dependencies and a fake
  player, advance time, and check the reel follows.

### Phase 5: Inline step editing — done

- The `Sheet` and `TimeInput` UI pieces (the `ActionMenu` already exists from phase 3; it now
  opens upward near the bottom of the window).
- Add step at the playhead / after a step, edit this step, move to current time, delete, jump
  here.
- The step editor with a step picker, time nudges and a note.
- Save overrides automatically, and offer "Reset to default" (with confirmation) for built-in
  tracks whose steps have been changed. Renaming and deleting the track from the track page's
  header menu (section 5.1) aren't on the track page yet; they're on the track list.

### Phase 6: Song sections — done

- The song sections bar: a row of chips (wrapping on wide screens, scrolling sideways on narrow
  ones), highlighting the current song section. Pressing a chip jumps to its start.
- Add (at the playhead), rename and edit times, set start to current time, and delete, from
  "+ Add section" and each chip's "⋯" menu, with the song section editor sheet.
- Validation: song sections must not overlap and must end after they start; problems are shown
  where the change was asked for (in the editor, or under the chips). The editor proposes
  sensible defaults (start at the playhead, end at the next song section's start or the end of the
  track).

### Phase 7: Step catalog — done

- Browse and search the catalog (names and descriptions) in one list, built-in steps first. Add
  steps and edit any step using image links, with a live preview, and a fallback (the step's name)
  wherever an image can't be loaded. Built-in steps work like built-in tracks: they can be edited
  (the changes are saved in the browser) but not deleted, and the UI doesn't label them.
- Deleting an added step that is used in a choreography shows a warning that lists the tracks where
  it is used. If the user confirms, its step placements stay in place as unnamed steps, so no
  timing work is lost.

### Phase 8: Polish and release

- Responsive pass on real devices, accessibility audit, keyboard shortcuts.
- Empty states and error states (invalid link, video not embeddable, storage full).
- Playwright end-to-end flows at desktop and mobile sizes.
- Production build and deployment to GitHub Pages (`.github/workflows/deploy.yml`), after the CI
  checks pass. Done.

### Phase 9: Choreography export and import

- Use case folders in the tracks feature (which already uses the choreography and step catalog
  features): `export-choreography/` builds a track's choreography file (the track, its
  choreography and the dance steps it uses) and downloads it; `import-choreography/` reads and
  checks a file, finds or adds its track, adds missing dance steps, and saves the choreography
  after confirmation.
- "Export choreography" in the track page's header menu; "Import choreography" on the track
  library page.
- Tests: unit tests for building and checking files (wrong format, malformed JSON, newer format
  version), matching the track by its source, and reusing or adding dance steps; a round trip
  (export, clear storage, import gives the same choreography); integration tests for the
  confirmation and for importing a track that isn't in the list; an end-to-end test that exports
  an edited choreography, clears storage, imports it and finds the edit again.

### Later phases (roughly in priority order)

1. **Practice aids:** playback speed (0.5×–1×) and looping a song section.
2. **Beat grid:** each track gets an optional BPM, first-beat offset and beats per bar; tap tempo;
   snapping to beat, half-beat or bar while placing and nudging steps (hold Shift/Alt to place
   freely); and count labels ("Bar 3 · 5"). This is an editing aid only; steps stay stored in
   seconds.
3. **More media sources:** a direct audio/video URL adapter, a local file adapter, and a Spotify
   adapter (Web Playback SDK, OAuth login, Premium required). The local file adapter brings in the
   `BlobStore` interface and its IndexedDB backend. All other data stays in localStorage.
4. **Step image uploads:** an `ImageSource` variant whose files are stored in the same IndexedDB
   `BlobStore`.
5. **PWA** (works offline, installable), then optional accounts and cloud sync, which would need
   a backend.

---

## 7. Testing strategy

There are three levels of tests. Most tests are unit tests, there are fewer integration tests, and
only a handful of end-to-end tests.

| Level           | What it checks                                                                            | Tool                              | Speed            |
| --------------- | ----------------------------------------------------------------------------------------- | --------------------------------- | ---------------- |
| **Unit**        | One piece in isolation: a domain rule, a pure function, a single component                | Vitest (+ Testing Library, jsdom) | Milliseconds     |
| **Integration** | Several real pieces of the app working together; only things outside the app are replaced | Vitest (+ Testing Library, jsdom) | Fast, no browser |
| **End to end**  | The whole built app in a real browser, flows across several pages                         | Playwright (desktop and mobile)   | Seconds          |

### 7.1 Where tests live

Unit and integration tests go in a `__test__/` folder next to the source files they test, named
after the file they test. Integration tests use the `.integration.test.ts` suffix:

```
src/domain/choreography/
  Choreography.ts
  __test__/
    Choreography.test.ts

src/features/tracks/add-track/
  addTrack.ts
  AddTrackForm.svelte
  __test__/
    addTrack.test.ts                     # unit test of the use case
    AddTrackForm.integration.test.ts     # the view with real dependencies
```

This keeps tests inside their use case (they move and get deleted together with the code) while
keeping the source folders uncluttered. End-to-end tests live in the top-level `e2e/`
folder, because they test the whole app rather than one feature.

Commands:

- `pnpm test`: all unit and integration tests
- `pnpm test:unit` / `pnpm test:integration`: just one group (two Vitest projects, selected by the
  `.integration.test.ts` suffix)
- `pnpm test:e2e`: end-to-end tests

### 7.2 Unit tests

- **Domain** (most tests): `Choreography` invariants, finding the active and next step, song
  section overlap rules, unnamed steps, link parsing, storage migrations.
- **Components:** a single component with simple props, e.g. a step card renders a named and an
  unnamed step correctly; ⋯ menus offer the right actions; editors validate their input.

### 7.3 Integration tests

Integration tests connect the app's **real** pieces (domain, use cases, repositories, state and
components) and replace only what is outside the app: YouTube and the browser's real storage.

**How dependencies are swapped (no module mocking):** `app/createDependencies.ts` builds the
repositories, chooses a storage backend for each, and creates the player registry. The app
provides each feature's dependencies through Svelte's context. A test builds its own set
instead:

```ts
const dependencies = createDependencies({
  keyValueStore: new InMemoryKeyValueStore(),
  playerRegistry: createFakePlayerRegistry(), // returns FakeMediaPlayer instances
});
renderWithDependencies(TrackPage, { trackId: 'demo-track' }, dependencies);
```

`FakeMediaPlayer` implements `MediaPlayer` and lets a test control time
(`fakePlayer.advanceTo(12.5)`), so playback-driven behaviour is tested without waiting or loading
YouTube.

Three kinds of integration test:

1. **Feature tests:** the main kind. Render a feature's views with real dependencies and act
   like a user. For example:
   - add a step through the ⋯ menu, check it is saved in the store, render the page again, and
     check the card is still in the reel
   - advance the fake player's time and check the active card and countdown change
   - edit a built-in track, then "Reset to default" brings back the default choreography
2. **Storage contract tests:** one shared test suite that every storage backend must pass: write,
   read, overwrite, delete, missing keys, and migrating data from an older version. It runs against
   the in-memory and localStorage backends now. When IndexedDB is added, the `BlobStore` gets its
   own contract suite, run against the IndexedDB backend with `fake-indexeddb`.
3. **Media player adapter tests:** check that each adapter correctly translates the `MediaPlayer`
   interface into its player's API, e.g. the YouTube adapter against a stub of the YouTube IFrame
   API. Later adapters (file URL, Spotify) get the same kind of test.

### 7.4 End-to-end tests

Playwright runs the production build at desktop and phone sizes, for flows that span several
pages: add a YouTube link in the library, open the track, place steps, reload and check they
persisted; override a built-in track and reset it; add a song section and jump to it; check the
page never scrolls sideways.

To keep these reliable, the end-to-end build will use `FakeMediaPlayer` instead of YouTube
(chosen with a test-only build flag in `createDependencies`), added when the first end-to-end
test plays a track. `FakeMediaPlayer` then moves out of `src/test-support/` so the build can
include it. One optional smoke test runs against real YouTube, outside the normal CI run.

---

## 8. Code conventions

- Names come from the glossary (section 3.0). Avoid vague names like `data`, `item`, `manager`,
  `session`.
- A name should be clear where it is _used_, not only inside its own folder. Make it more specific
  when it would be ambiguous on its own (e.g. `SongSection` rather than `Section`), but don't add
  prefixes that only repeat the folder name.
- Keep functions and components small. Split a component when it does more than one thing.
- Keep domain logic out of Svelte components. Views call use case functions or state methods
  from their feature.
- Follow the structure in section 4.2: architecture at the root; inside `features/`, one folder per
  feature and one folder per use case; every Svelte file is a view, and only the route table makes
  a view a page.
- Avoid `any`. Use discriminated unions for anything that has variants.
- Put unit and component tests in a `__test__/` folder next to the code they test
  (`choreography/__test__/Choreography.test.ts`). See section 7.
- Write comments that explain _why_, not _what_.
- Build only what the current phase needs. No placeholder fields, options or comments for future
  features; the roadmap lives in this plan, not in the code.
- Every directory has a `README.md`, written and kept up to date by the LLM that changes the
  directory (section 4.5).
- Record significant decisions as short notes in `docs/decisions/` (e.g. "time is always
  seconds", "overrides are saved as a whole copy").

---

## 9. Open questions

1. **Dance style(s):** decided: the built-in catalog is **Argentine tango** (caminata, salida,
   ochos, giro, cruzada, sacada, boleo and so on). Whether counts are 4-based or 8-based is still
   open.
2. **Built-in tracks and images:** which songs should ship as built-in tracks, and where do the
   step images come from (drawn, photos, generated)? The YouTube videos must allow embedding.
3. **Practice aids:** are speed control and song section looping needed in v1, or can they stay in
   the first later phase?
4. **Several steps at once:** can two steps share the same time (e.g. arms and feet)? The plan
   currently assumes one active step at a time.
5. **Hosting target:** decided: **GitHub Pages**, deployed by GitHub Actions after the CI checks
   pass. Relative asset paths mean no base path setting is needed. If the app ever needs a server,
   an API can be added separately (e.g. Cloud Run) without moving the site.
