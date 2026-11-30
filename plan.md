# Music Step Guide — Development Plan

A static single-page web app that plays a music track (YouTube in v1) and shows which dance
step to do at each moment. Steps and song sections are placed on the track's timeline, can be
edited in place, and are saved in the browser.

---

## 1. Goals and non-goals

### v1 goals

- Pick a **built-in track** from a library, or **add your own YouTube link** (saved in localStorage).
- While a track plays, a scrolling **step reel** shows the steps as cards with images and names.
  It follows playback, highlights the active step (with its description), and shows previous and
  upcoming steps so the user can find a spot in the song by the move they just did.
- A **catalog of dance steps** (name, image, description): built-in steps plus user-added steps
  that use image links.
- **Place, edit and remove steps** at points in the track. For built-in tracks the user's changes
  **override** the defaults, are saved locally, and can be reset.
- **Named song sections** (Intro, Verse, Chorus…) as time ranges, edited separately from steps.
- **Jump to any point** in the track from a song section or a step.
- **One screen for both practising and editing**: no separate edit mode. Editing is reached
  through small "⋯" menus.
- Works well on a **wide desktop** screen and on a **vertical mobile** screen.
- Served as a **static site** (no server, no login).

### Not in v1, but the design leaves room for them

- Other media sources: direct audio/video URLs, local file uploads, Spotify (with login).
- Uploading step images as files instead of links.
- A beat grid (BPM and offset), snapping to beats, tap tempo, and labelling positions with counts
  ("Bar 3 · 5").
- Playback speed control and looping a song section.
- Exporting and importing choreographies as JSON, accounts and cloud sync, and a PWA that works
  offline.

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

The app has three small domain areas (bounded contexts). Each one is plain TypeScript with no
Svelte imports, so it is easy to read and test.

### 3.0 Glossary (shared vocabulary)

These words mean the same thing in conversation, in the UI, and in the code. New code should use
them, and a new concept should be added here before it is used in code. The glossary will also be
copied into the README.

| Term                     | Code name                             | Meaning                                                                                                                                                                                                                   |
| ------------------------ | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Track**                | `Track`                               | A piece of music (or video with music) that a choreography is made for. It is either built in or added by the user.                                                                                                       |
| **Track source**         | `TrackSource`                         | Where a track's media comes from and how to play it: a YouTube video in v1; later a file URL, an uploaded file, or Spotify. (Not called `MediaSource`, to avoid confusion with the browser's built-in `MediaSource` API.) |
| **Built-in / user**      | `origin`                              | Whether something ships with the app as a static file in `src/built-in/` (read-only, but a built-in track's choreography can be overridden) or was created by the user and saved in the browser.                          |
| **Default choreography** | `src/built-in/choreographies/`        | The built-in choreography for a built-in track. It is shown unless the user has an override.                                                                                                                              |
| **Dance step**           | `DanceStep`                           | An entry in the step catalog: a move with a name, an image and a description. It is not tied to any track.                                                                                                                |
| **Step catalog**         | `catalog`                             | The collection of all dance steps, built-in and user-added.                                                                                                                                                               |
| **Step image**           | `ImageSource`                         | Where a dance step's image comes from: an image link in v1, an uploaded file later. Internal to the step catalog.                                                                                                         |
| **Step placement**       | `StepPlacement`                       | A point in a track where a step starts ("Turn at 0:18"), usually with a dance step chosen. The same dance step can be placed many times.                                                                                  |
| **Unnamed step**         | `StepPlacement` without `danceStepId` | A step placement with no dance step chosen: just a marked point in the track. Its time is shown as its title.                                                                                                             |
| **Song section**         | `SongSection`                         | A named part of the song's structure with a start and end time: Intro, Verse 1, Chorus… It describes the music, not the dance.                                                                                            |
| **Choreography**         | `Choreography`                        | Everything planned for one track: its step placements and its song sections. There is one per track.                                                                                                                      |
| **Override**             | (stored by `ChoreographyRepository`)  | The user's edited copy of a built-in track's choreography. "Reset to default" deletes it.                                                                                                                                 |
| **Active step**          | `activeStepAt(time)`                  | The most recently started step placement: the last one at or before the current time. Steps have no duration, so this does not mean the step is still being danced.                                                       |
| **Next step**            | `nextStepAfter(time)`                 | The upcoming step placement, shown with a countdown.                                                                                                                                                                      |
| **Step reel**            | `StepReel`                            | The scrolling sequence of step cards on the track page. It follows playback and is used to browse and jump.                                                                                                               |
| **Step card**            | `StepCard`                            | One step placement shown in the step reel: the dance step's image, name and time. It is styled as past, active or upcoming.                                                                                               |
| **Playhead**             | `currentTime`                         | The current playback position in the track.                                                                                                                                                                               |
| **Track page**           | `features/track-page`                 | The main screen for one track: it plays the track, shows the active and next step, and allows editing steps and song sections.                                                                                            |
| **Media player**         | `MediaPlayer`                         | The interface for playing, pausing and seeking any track source. Each kind of track source has its own implementation (adapter).                                                                                          |
| **Seconds**              | `Seconds`                             | The only unit of time in the domain. Every time value is stored in seconds.                                                                                                                                               |
| **Beat grid** (later)    | `BeatGrid`                            | A track's optional BPM, first-beat offset and beats per bar. Used only to snap and label times while editing.                                                                                                             |

### 3.1 Media: what can be played

```ts
// A discriminated union. Adding a source means adding a new variant and a new adapter.
type TrackSource = { kind: 'youtube'; videoId: string };
// later: | { kind: 'audio-url'; url: string }
// later: | { kind: 'local-file'; fileId: string }   // stored in IndexedDB
// later: | { kind: 'spotify'; trackUri: string }

interface Track {
  id: TrackId;
  title: string;
  source: TrackSource;
  origin: 'built-in' | 'user';
}
```

### 3.2 Step catalog: which steps exist

```ts
// Internal to the step catalog: used only for dance step images. If other parts of the app
// need images later (e.g. track cover art), they get their own type.
type ImageSource = { kind: 'url'; url: string };
// later: | { kind: 'uploaded'; blobId: string }

interface DanceStep {
  id: DanceStepId;
  name: string;
  description: string;
  image: ImageSource;
  origin: 'built-in' | 'user';
}
```

### 3.3 Choreography: what happens when in a track

```ts
type Seconds = number;   // the single unit of time in the domain (a branded type in code)

interface StepPlacement {
  id: PlacementId;
  danceStepId?: DanceStepId;  // optional: left empty for an unnamed step (a marker to fill in later)
  at: Seconds;
  note?: string;          // e.g. "start on left foot"
}

interface SongSection {
  id: SongSectionId;
  name: string;           // "Intro", "Verse 1", "Chorus"…
  start: Seconds;
  end: Seconds;
}

// The aggregate root: one per track.
class Choreography {
  readonly trackId: TrackId;
  // Invariants: steps are sorted by time, song sections are sorted and don't overlap,
  // and all times are >= 0.
  addStep(at, danceStepId?): Choreography
  moveStep(placementId, at): Choreography
  changeStep(placementId, danceStepId | undefined): Choreography
  removeStep(placementId): Choreography
  addSongSection(name, start, end): Choreography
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
- **Time is always stored in seconds.** The beat grid added later is only an editing aid (for
  snapping and count labels) and does not change how steps are stored.
- **Immutable updates.** Each method returns a new `Choreography`. This makes Svelte's reactivity
  predictable and keeps undo easy to add later.
- **Overrides are saved as a whole copy.** When a user edits a built-in track, the full edited
  choreography is saved under that track's id. Loading reads "user copy if one exists, otherwise
  the built-in default". "Reset to default" deletes the user copy. This is far simpler than
  merging diffs, and the data is small.

---

## 4. Architecture

### 4.1 Principles

- **Vertical slices.** Code is grouped by _feature_ (what the user does), not by technical layer.
  A slice holds its components, its state and its use cases together.
- **Framework-free domain.** Domain rules live in `domain/` modules with no Svelte imports.
- **Ports and adapters only where variation is real.** `MediaPlayer`, the repositories and
  their storage backends, and `ImageSource` rendering each sit behind an interface, because each
  will get more implementations. Everything else stays concrete and simple.
- **Readability over purity.** No layering for the sake of layering. A small slice may be just a
  component and a store.
- **Each slice exposes a public `index.ts`.** Other slices import only from it, never from a
  slice's internal files. ESLint (`eslint-plugin-boundaries` or `no-restricted-imports`) enforces
  this.

### 4.2 Folder structure

```
src/
  main.ts
  app/                          # app shell: routing, layout, wiring dependencies together
    App.svelte
    routes.ts
    dependencies.ts             # creates repositories and the player registry (simple manual DI)
    styles/                     # design tokens (colours, spacing, breakpoints) and global CSS

  domain/                       # pure TypeScript domain model, shared by all slices
    media/                      # TrackSource, Track
    catalog/                    # DanceStep, ImageSource
    choreography/               # Choreography, StepPlacement, SongSection (tests in __test__/)
    shared/                     # Seconds, ids, formatTime()

  features/
    track-library/              # browse built-in and user tracks; add, rename or delete a user track
      TrackLibraryPage.svelte
      AddTrackForm.svelte
      trackLibrary.svelte.ts    # state and use cases
      index.ts
    playback/                   # MediaPlayer port, player registry, YouTube adapter
      MediaPlayer.ts            # the interface
      playerRegistry.ts         # TrackSource kind -> adapter, plus link parsers
      youtube/
        YouTubePlayer.ts
        parseYouTubeLink.ts
      PlayerHost.svelte         # renders the correct player for a source
      playbackState.svelte.ts   # current time, playing/paused, duration
      index.ts
    track-page/                 # THE main screen: plays one track, shows its steps and song sections, edits inline
      TrackPage.svelte
      StepReel.svelte           # scrolling sequence of step cards that follows playback
      StepCard.svelte           # one step placement: image, name, time; past / active / upcoming
      TrackProgressBar.svelte   # seek bar with a tick for each step placement
      StepEditorSheet.svelte    # add or edit one step (dialog on desktop, bottom sheet on mobile)
      trackPage.svelte.ts       # loads the track and choreography, connects them to playback
      index.ts
    song-sections/              # the song section strip, kept apart from steps
      SongSectionStrip.svelte
      SongSectionEditorSheet.svelte
      index.ts
    step-catalog/               # browse and search steps; add, edit or delete user steps
      CatalogPage.svelte
      StepPicker.svelte         # reused by the step editor to choose a step
      DanceStepForm.svelte
      StepImage.svelte          # renders any ImageSource
      index.ts

  infrastructure/
    storage/                    # storage backends; more can be added side by side
      KeyValueStore.ts          # interface for small JSON records
      localStorage/             # v1 backend: LocalStorageKeyValueStore, versioning and migrations
      memory/                   # in-memory backend for tests
      # later: indexedDb/       # e.g. an IndexedDB BlobStore for uploaded audio and images
    repositories/
      TrackRepository.ts        # built-in tracks + user tracks (from a KeyValueStore)
      DanceStepRepository.ts    # built-in steps + user steps (from a KeyValueStore)
      ChoreographyRepository.ts # built-in defaults + user overrides (from a KeyValueStore)

  shared/ui/                    # generic, domain-free UI pieces
    ActionMenu.svelte           # the ⋯ dropdown
    Sheet.svelte                # dialog on desktop, bottom sheet on mobile
    Button.svelte, TimeInput.svelte, ...

  built-in/                     # static files for everything that ships with the app ("built-in" in the glossary)
    tracks.json                 # read-only; imported at build time so TypeScript checks them
    dance-steps.json
    choreographies/<trackId>.json   # the default choreography for each built-in track

public/
  built-in/
    step-images/                # images for the built-in dance steps
```

Adding a new feature normally means adding a new folder under `features/` and, if needed, a new
domain type. Existing slices rarely need to change.

### 4.3 The media player abstraction

```ts
interface MediaPlayer {
  mount(container: HTMLElement): Promise<void>;
  load(source: TrackSource): Promise<void>;
  play(): void;
  pause(): void;
  seekTo(time: Seconds): void;
  getCurrentTime(): Seconds;
  getDuration(): Seconds | undefined;
  onStateChange(listener: (state: PlaybackStatus) => void): Unsubscribe;
  destroy(): void;
  // later, optional: setPlaybackRate(rate)
}

interface TrackSourceAdapter {
  kind: TrackSource['kind'];
  parseLink(input: string): TrackSource | null; // e.g. a youtube.com or youtu.be URL -> { kind: 'youtube', videoId }
  createPlayer(): MediaPlayer;
}
```

- `playerRegistry` holds the adapters. "Add a link" asks each adapter to parse the input, and the
  first match wins. To add Spotify, file or URL support later, write one adapter and register it.
  No other code changes.
- The YouTube API has no `timeupdate` event, so `playbackState` **polls `getCurrentTime()` with
  `requestAnimationFrame`** (about every 100–200 ms) while the track is playing. Native media
  adapters added later can use real events behind the same interface.
- A `FakeMediaPlayer` is used in component tests and end-to-end tests, so they don't depend on
  YouTube.

### 4.4 Persistence

Persistence is **not one single mechanism**. The app can have several storage backends side by
side, and each kind of data uses whichever backend suits it. **localStorage is the first backend**
and covers all v1 data. Other backends, such as IndexedDB, are added when a feature needs them.
They are added alongside localStorage, not as a replacement for it.

How it fits together:

- **Features depend on repositories, never on a storage technology.** For example,
  `ChoreographyRepository` has methods like `get(trackId)`, `save(choreography)` and
  `resetToDefault(trackId)`. The UI and the domain don't know where the data lives.
- **Repositories depend on small storage interfaces**, one per _kind_ of storage need:
  - `KeyValueStore`: small JSON records (tracks, steps, choreographies). Implemented in v1 by
    `LocalStorageKeyValueStore`, plus an in-memory version for tests.
  - Later, `BlobStore`: large binary files (uploaded audio, step images). Implemented by an
    IndexedDB backend when file uploads are built. localStorage is a poor fit for these because
    of its ~5 MB limit and because it only stores strings.
- **`app/dependencies.ts` decides which backend each repository uses.** Changing or adding a
  backend for one kind of data is a change there, and other features don't notice.
- **Repository and store interfaces are async (`Promise`-based) from the start**, even though
  localStorage is synchronous. That way an asynchronous backend like IndexedDB can be added later
  without changing any callers.

localStorage details for v1:

- One key per kind of data, with a version number:
  `msg.v1.userTracks`, `msg.v1.userDanceSteps`, `msg.v1.choreography.<trackId>`.
- The localStorage backend reads the stored schema version and runs migrations, so the data
  format can change safely between releases. Each backend handles its own versioning.
- Repositories combine **built-in data** (read-only JSON files from `src/built-in/`) with **user
  data** from their storage backend.
- If localStorage is full or unavailable, show a friendly message and keep working in memory.

---

## 5. UX design

### 5.1 One screen: practise and edit together

There is no separate edit mode. The track page always shows the playback view, and
editing is reached through small, unobtrusive **⋯ action menus** wherever they make sense:

| Where                        | Menu items                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------- |
| A step card in the step reel | **Jump here**, **Edit this step**, **Move to current time**, **Add step after**, **Delete** |
| Step reel header             | **+ Add step at 0:42** (at the playhead)                                                    |
| A song section chip          | **Jump here**, **Rename / edit times**, **Set start to current time**, **Delete**           |
| Song section strip           | **+ Add song section here**                                                                 |
| Track header                 | **Reset to default** (built-in tracks with an override), **Rename / delete** (user tracks)  |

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
  ┃ ┌────────────┐  Turn       NOW   ⋯  ┃   ← active step: larger, highlighted,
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

- **Steps only have a start time.** "Active" means "the most recently started step"; it does not
  mean the step lasts until the next one. There is often a pause before the next step, so the
  reel shows **no progress bar or duration** for the active step, since that would wrongly
  suggest the step fills the gap.
- **Follows playback.** While the track plays, the reel scrolls smoothly so the active card stays
  in view (near the upper third, so more upcoming steps than past steps are visible). The scroll
  is instant when `prefers-reduced-motion` is set.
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

Song sections have their **own strip**, positioned separately from the step reel, so the user does
not confuse the song's structure with the dance steps:

- Desktop: a coloured strip directly **under the video**, across the full width, with one block
  per song section sized by its duration. Clicking a block jumps to its start.
- Mobile: a horizontally scrollable row of **song section chips** under the player controls.
- The current song section is highlighted while the track plays.

### 5.4 Desktop layout (wide)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ◀ Library    Song Title                                  ⋯ (reset / rename)  │
├────────────────────────────────────────────┬─────────────────────────────────┤
│                                            │ STEPS        + Add step at 0:42 │
│                                            │   ┌─────┐ 0:04 Basic            │
│              YouTube video                 │   └─────┘                       │
│                                            │ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓ │
│                                            │ ┃┌───────┐ 0:12 NOW        ⋯ ┃ │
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

- The left column holds the media, the playback controls (with a progress bar whose small ticks
  mark each step) and the song section strip.
- The right column is the step reel at full height, scrolling on its own.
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
│┃┌──────┐ 0:12 NOW    ⋯ ┃│  ← step reel scrolls underneath
│┃│ img  │ Turn          ┃│
│┃└──────┘ Pivot on the… ┃│
│┗━━━━━━━━━━━━━━━━━━━━━━━┛│
│  ┌────┐ 0:18 Side · 3s  │
│  └────┘                 │
└─────────────────────────┘
```

- The video, controls and song section chips stay pinned at the top. The step reel fills the rest
  of the screen and scrolls underneath them.
- On very short screens (e.g. a phone in landscape) the video shrinks so the active step card
  stays visible.
- Touch targets are at least 44 px. Menus and editors open as bottom sheets.

### 5.6 Other screens

- **Track library** (`#/`): cards for built-in and user tracks, plus an "Add YouTube link" form
  that validates the link and fetches the title through YouTube's oEmbed endpoint, with manual
  entry as a fallback.
- **Step catalog** (`#/catalog`): a searchable grid of steps. User steps can be added, edited and
  deleted (name, description, image URL with a preview). Built-in steps are read-only.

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
  the in-memory backend, and the three repositories, with tests.
- Built-in data in `src/built-in/`: 2–3 tracks, 8–12 dance steps with images, and a default
  choreography for each track.

### Phase 2: Playback

- The `MediaPlayer` interface, the player registry, the YouTube adapter and the link parser
  (supports `youtube.com/watch`, `youtu.be`, `shorts` and `embed` URLs).
- `PlayerHost.svelte` and `playbackState` (play/pause/seek/current time, with polling).
- `FakeMediaPlayer` for tests.

### Phase 3: Track library

- List built-in and user tracks. Add a YouTube link (validate it, fetch the title, save it).
  Rename and delete user tracks.

### Phase 4: Track page (playback view)

- Load the track and its choreography.
- The step reel: step cards with images, the active card highlighted with its description, the
  next card with a countdown, following playback, free scrolling with "Back to
  current step", and song section dividers.
- Tap a card to jump. The progress bar shows a tick for each step.

### Phase 5: Inline step editing

- The `ActionMenu` and `Sheet` UI pieces.
- Add step here / at the playhead, edit this step, move to current time, delete.
- The step editor with a step picker, time nudges and a note.
- Save overrides automatically, and offer "Reset to default" for built-in tracks.

### Phase 6: Song sections

- The song section strip (desktop) and song section chips (mobile), highlighting the current
  song section.
- Add, rename, adjust times, set start to current time, and delete. Jump to a song section.
- Validation: song sections must not overlap; the editor proposes sensible defaults (start at the
  playhead, end at the next song section's start).

### Phase 7: Step catalog

- Browse and search the catalog. Add, edit and delete user steps using image URLs, with a preview
  and a fallback image if the link fails.
- Deleting a user step that is used in a choreography shows a warning that lists the tracks where
  it is used. If the user confirms, its step placements stay in place as unnamed steps, so no
  timing work is lost.

### Phase 8: Polish and release

- Responsive pass on real devices, accessibility audit, keyboard shortcuts.
- Empty states and error states (invalid link, video not embeddable, storage full).
- Playwright end-to-end flows at desktop and mobile sizes.
- Production build and deployment to a static host (GitHub Pages, Netlify or Cloudflare Pages),
  including the base path setting. The host's build settings must use pnpm (`pnpm install` and
  `pnpm build`).

### Later phases (roughly in priority order)

1. **Practice aids:** playback speed (0.5×–1×) and looping a song section.
2. **Beat grid:** each track gets an optional BPM, first-beat offset and beats per bar; tap tempo;
   snapping to beat, half-beat or bar while placing and nudging steps (hold Shift/Alt to place
   freely); and count labels ("Bar 3 · 5"). This is an editing aid only; steps stay stored in
   seconds.
3. **Export and import** a choreography or the whole library as JSON, for backup and sharing.
4. **More media sources:** a direct audio/video URL adapter, a local file adapter, and a Spotify
   adapter (Web Playback SDK, OAuth login, Premium required). The local file adapter brings in the
   `BlobStore` interface and its IndexedDB backend. All other data stays in localStorage.
5. **Step image uploads:** an `ImageSource` variant whose files are stored in the same IndexedDB
   `BlobStore`.
6. **PWA** (works offline, installable), then optional accounts and cloud sync, which would need
   a backend.

---

## 7. Testing strategy

**Where tests live:** unit and component tests go in a `__test__/` folder next to the source
files they test, named after the file they test:

```
src/domain/choreography/
  Choreography.ts
  SongSection.ts
  __test__/
    Choreography.test.ts
    SongSection.test.ts
```

This keeps tests inside their vertical slice (they move and get deleted together with the code)
while keeping the source folders uncluttered. End-to-end tests live in the top-level `e2e/`
folder, because they test the whole app rather than one file.

- **Domain** (most tests): `Choreography` invariants, finding the active and next step, song
  section overlap rules, link parsing, storage migrations.
- **Components:** the step reel's active and next card update as a fake player's time advances; ⋯ menus open the
  right editor; the editors validate their input.
- **End to end** (Playwright, desktop and mobile): add a YouTube link, then place steps, then
  reload and check they persisted; override a built-in track and reset it; add a song section and jump
  to it. Uses `FakeMediaPlayer`, with one optional smoke test against real YouTube.

---

## 8. Code conventions

- Names come from the glossary (section 3.0). Avoid vague names like `data`, `item`, `manager`,
  `session`.
- A name should be clear where it is _used_, not only inside its own folder. Make it more specific
  when it would be ambiguous on its own (e.g. `SongSection` rather than `Section`), but don't add
  prefixes that only repeat the folder name.
- Keep functions and components small. Split a component when it does more than one thing.
- Keep domain logic out of Svelte components. Components call use-case functions or state
  methods from their slice.
- Avoid `any`. Use discriminated unions for anything that has variants.
- Put unit and component tests in a `__test__/` folder next to the code they test
  (`choreography/__test__/Choreography.test.ts`). See section 7.
- Write comments that explain _why_, not _what_.
- Record significant decisions as short notes in `docs/decisions/` (e.g. "time is always
  seconds", "overrides are saved as a whole copy").

---

## 9. Open questions

1. **Dance style(s):** which style is the built-in catalog for (salsa, line dance, hip-hop…)?
   This decides the initial steps and whether counts are 4-based or 8-based.
2. **Built-in tracks and images:** which songs should ship as built-in tracks, and where do the
   step images come from (drawn, photos, generated)? The YouTube videos must allow embedding.
3. **Practice aids:** are speed control and song section looping needed in v1, or can they stay in
   the first later phase?
4. **Several steps at once:** can two steps share the same time (e.g. arms and feet)? The plan
   currently assumes one active step at a time.
5. **Hosting target:** GitHub Pages, Netlify, Cloudflare Pages or something else? This affects
   the base path and CI deployment setup.
