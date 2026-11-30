/**
 * Small helpers for checking unknown data (from storage or JSON files) before trusting it.
 * Each feature's data/ folder uses them to turn stored data into domain types.
 */

export class InvalidDataError extends Error {
  override name = 'InvalidDataError';
}

export type UnknownRecord = Record<string, unknown>;

export function asRecord(value: unknown, description: string): UnknownRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new InvalidDataError(`Expected a ${description} object`);
  }
  return value as UnknownRecord;
}

export function requiredString(record: UnknownRecord, field: string): string {
  const value = record[field];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new InvalidDataError(`Expected "${field}" to be a non-empty string`);
  }
  return value;
}

export function optionalString(record: UnknownRecord, field: string): string | undefined {
  const value = record[field];
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') throw new InvalidDataError(`Expected "${field}" to be a string`);
  return value;
}

/** A finite number that is 0 or more, e.g. a time in seconds. */
export function requiredNonNegativeNumber(record: UnknownRecord, field: string): number {
  const value = record[field];
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new InvalidDataError(`Expected "${field}" to be a number, 0 or more`);
  }
  return value;
}

export function requiredArray(record: UnknownRecord, field: string): unknown[] {
  const value = record[field];
  if (!Array.isArray(value)) throw new InvalidDataError(`Expected "${field}" to be a list`);
  return value;
}

/**
 * Parses a stored list, skipping (and logging) any item that is broken,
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
