import type { StepTime } from './StepPlacement';

export type SongSectionId = string;

/** A named part of the song's structure (Intro, Verse 1, Chorus…). It describes the music, not the dance. */
export interface SongSection {
  readonly id: SongSectionId;
  readonly name: string;
  readonly start: StepTime;
  readonly end: StepTime;
}
