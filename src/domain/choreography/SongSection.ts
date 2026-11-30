import type { Brand, Seconds } from '../shared';

export type SongSectionId = Brand<string, 'SongSectionId'>;

/** A named part of the song's structure (Intro, Verse 1, Chorus…). It describes the music, not the dance. */
export interface SongSection {
  readonly id: SongSectionId;
  readonly name: string;
  readonly start: Seconds;
  readonly end: Seconds;
}
