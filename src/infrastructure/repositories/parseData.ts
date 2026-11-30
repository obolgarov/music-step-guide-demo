/**
 * Turns unknown data (from storage or built-in JSON files) into checked domain data.
 * Stored data can be old, hand-edited or corrupted, so nothing is trusted without checking.
 */
import type { DanceStep, DanceStepId, ImageSource } from '@/domain/catalog';
import type {
  ChoreographyData,
  PlacementId,
  SongSection,
  SongSectionId,
  StepPlacement,
} from '@/domain/choreography';
import type { Track, TrackId, TrackSource } from '@/domain/media';
import { seconds, type Origin } from '@/domain/shared';

export class InvalidDataError extends Error {
  override name = 'InvalidDataError';
}

export function parseTrack(value: unknown, origin: Origin): Track {
  const record = asRecord(value, 'track');
  return {
    id: requiredString(record, 'id') as TrackId,
    title: requiredString(record, 'title'),
    source: parseTrackSource(record['source']),
    origin,
  };
}

export function parseDanceStep(value: unknown, origin: Origin): DanceStep {
  const record = asRecord(value, 'dance step');
  return {
    id: requiredString(record, 'id') as DanceStepId,
    name: requiredString(record, 'name'),
    description: optionalString(record, 'description') ?? '',
    image: parseImageSource(record['image']),
    origin,
  };
}

export function parseChoreographyData(value: unknown): ChoreographyData {
  const record = asRecord(value, 'choreography');
  return {
    trackId: requiredString(record, 'trackId') as TrackId,
    steps: requiredArray(record, 'steps').map(parseStepPlacement),
    songSections: requiredArray(record, 'songSections').map(parseSongSection),
  };
}

/**
 * Parses a list of items, skipping (and logging) any item that is broken,
 * so one bad record doesn't make the user lose all their other data.
 */
export function parseListSkippingInvalid<Item>(
  value: unknown,
  parseItem: (item: unknown) => Item,
  description: string,
): Item[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) {
    console.warn(`Ignoring stored ${description}: expected a list`);
    return [];
  }

  return value.flatMap((item: unknown) => {
    try {
      return [parseItem(item)];
    } catch (error) {
      console.warn(`Ignoring a broken stored ${description} item`, error);
      return [];
    }
  });
}

// --- Parts ---

function parseTrackSource(value: unknown): TrackSource {
  const record = asRecord(value, 'track source');
  const kind = requiredString(record, 'kind');
  if (kind === 'youtube') return { kind, videoId: requiredString(record, 'videoId') };
  throw new InvalidDataError(`Unknown track source kind "${kind}"`);
}

function parseImageSource(value: unknown): ImageSource {
  const record = asRecord(value, 'image source');
  const kind = requiredString(record, 'kind');
  if (kind === 'url') return { kind, url: requiredString(record, 'url') };
  throw new InvalidDataError(`Unknown image source kind "${kind}"`);
}

function parseStepPlacement(value: unknown): StepPlacement {
  const record = asRecord(value, 'step placement');
  const danceStepId = optionalString(record, 'danceStepId');
  const note = optionalString(record, 'note');
  return {
    id: requiredString(record, 'id') as PlacementId,
    at: requiredSeconds(record, 'at'),
    ...(danceStepId !== undefined && { danceStepId: danceStepId as DanceStepId }),
    ...(note !== undefined && { note }),
  };
}

function parseSongSection(value: unknown): SongSection {
  const record = asRecord(value, 'song section');
  return {
    id: requiredString(record, 'id') as SongSectionId,
    name: requiredString(record, 'name'),
    start: requiredSeconds(record, 'start'),
    end: requiredSeconds(record, 'end'),
  };
}

// --- Basic checks ---

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown, description: string): UnknownRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new InvalidDataError(`Expected a ${description} object`);
  }
  return value as UnknownRecord;
}

function requiredString(record: UnknownRecord, field: string): string {
  const value = record[field];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new InvalidDataError(`Expected "${field}" to be a non-empty string`);
  }
  return value;
}

function optionalString(record: UnknownRecord, field: string): string | undefined {
  const value = record[field];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') throw new InvalidDataError(`Expected "${field}" to be a string`);
  return value;
}

function requiredSeconds(record: UnknownRecord, field: string) {
  const value = record[field];
  if (typeof value !== 'number') throw new InvalidDataError(`Expected "${field}" to be a number`);
  try {
    return seconds(value);
  } catch (error) {
    throw new InvalidDataError(`Expected "${field}" to be a time in seconds`, { cause: error });
  }
}

function requiredArray(record: UnknownRecord, field: string): unknown[] {
  const value = record[field];
  if (!Array.isArray(value)) throw new InvalidDataError(`Expected "${field}" to be a list`);
  return value;
}
