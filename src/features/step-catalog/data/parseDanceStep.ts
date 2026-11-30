import type { DanceStep, ImageSource } from '@/domain/choreography';
import { asRecord, InvalidDataError, optionalString, requiredString } from '@/shared/dataChecks';

/** Checks unknown data (stored or built-in) and turns it into a DanceStep. */
export function parseDanceStep(value: unknown, origin: DanceStep['origin']): DanceStep {
  const record = asRecord(value, 'dance step');
  return {
    id: requiredString(record, 'id'),
    name: requiredString(record, 'name'),
    description: optionalString(record, 'description') ?? '',
    image: parseImageSource(record['image']),
    origin,
  };
}

function parseImageSource(value: unknown): ImageSource {
  const record = asRecord(value, 'image source');
  const kind = requiredString(record, 'kind');
  if (kind === 'url') return { kind, url: requiredString(record, 'url') };
  throw new InvalidDataError(`Unknown image source kind "${kind}"`);
}
