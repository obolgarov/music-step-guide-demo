import type { Track, TrackSource } from '@/domain/media';
import { asRecord, InvalidDataError, requiredString } from '@/shared/dataChecks';

/** Checks unknown data (stored or built-in) and turns it into a Track. */
export function parseTrack(value: unknown, origin: Track['origin']): Track {
  const record = asRecord(value, 'track');
  return {
    id: requiredString(record, 'id'),
    title: requiredString(record, 'title'),
    source: parseTrackSource(record['source']),
    origin,
  };
}

function parseTrackSource(value: unknown): TrackSource {
  const record = asRecord(value, 'track source');
  const kind = requiredString(record, 'kind');
  if (kind === 'youtube') return { kind, videoId: requiredString(record, 'videoId') };
  throw new InvalidDataError(`Unknown track source kind "${kind}"`);
}
