import type { ChoreographyData, SongSection, StepPlacement } from '@/domain/choreography';
import {
  asRecord,
  optionalString,
  requiredArray,
  requiredNonNegativeNumber,
  requiredString,
} from '@/shared/dataChecks';

/** Checks unknown data (stored or built-in) and turns it into choreography data. */
export function parseChoreographyData(value: unknown): ChoreographyData {
  const record = asRecord(value, 'choreography');
  return {
    trackId: requiredString(record, 'trackId'),
    steps: requiredArray(record, 'steps').map(parseStepPlacement),
    songSections: requiredArray(record, 'songSections').map(parseSongSection),
  };
}

function parseStepPlacement(value: unknown): StepPlacement {
  const record = asRecord(value, 'step placement');
  const danceStepId = optionalString(record, 'danceStepId');
  const note = optionalString(record, 'note');
  return {
    id: requiredString(record, 'id'),
    at: requiredNonNegativeNumber(record, 'at'),
    ...(danceStepId !== undefined && { danceStepId }),
    ...(note !== undefined && { note }),
  };
}

function parseSongSection(value: unknown): SongSection {
  const record = asRecord(value, 'song section');
  return {
    id: requiredString(record, 'id'),
    name: requiredString(record, 'name'),
    start: requiredNonNegativeNumber(record, 'start'),
    end: requiredNonNegativeNumber(record, 'end'),
  };
}
