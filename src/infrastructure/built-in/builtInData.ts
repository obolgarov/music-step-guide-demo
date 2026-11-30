/**
 * Loads the static files in src/built-in/ (everything that ships with the app) and checks them
 * with the same parsers used for stored data, so a mistake in a data file fails loudly in tests.
 */
import danceStepsFile from '@/built-in/dance-steps.json';
import tracksFile from '@/built-in/tracks.json';
import type { DanceStep } from '@/domain/catalog';
import type { ChoreographyData } from '@/domain/choreography';
import type { Track } from '@/domain/media';
import { parseChoreographyData, parseDanceStep, parseTrack } from '../repositories/parseData';

const choreographyFiles: Record<string, unknown> = import.meta.glob(
  '/src/built-in/choreographies/*.json',
  { eager: true, import: 'default' },
);

export interface BuiltInData {
  tracks: Track[];
  danceSteps: DanceStep[];
  defaultChoreographies: ChoreographyData[];
}

export function loadBuiltInData(): BuiltInData {
  return {
    tracks: tracksFile.map((track) => parseTrack(track, 'built-in')),
    danceSteps: danceStepsFile.map((danceStep) => parseDanceStep(danceStep, 'built-in')),
    defaultChoreographies: Object.values(choreographyFiles).map(parseChoreographyData),
  };
}
