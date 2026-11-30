import { describe, expect, it, vi } from 'vitest';
import {
  asRecord,
  InvalidDataError,
  optionalString,
  parseListSkippingInvalid,
  requiredArray,
  requiredNonNegativeNumber,
  requiredString,
} from '../dataChecks';

describe('data checks', () => {
  it('accepts only plain objects as records', () => {
    expect(asRecord({ a: 1 }, 'thing')).toEqual({ a: 1 });
    expect(() => asRecord(null, 'thing')).toThrow(InvalidDataError);
    expect(() => asRecord([], 'thing')).toThrow(InvalidDataError);
    expect(() => asRecord('text', 'thing')).toThrow(InvalidDataError);
  });

  it('checks required and optional strings', () => {
    expect(requiredString({ name: 'Spin' }, 'name')).toBe('Spin');
    expect(() => requiredString({ name: ' ' }, 'name')).toThrow(InvalidDataError);
    expect(() => requiredString({}, 'name')).toThrow(InvalidDataError);
    expect(optionalString({}, 'note')).toBeUndefined();
    expect(optionalString({ note: null }, 'note')).toBeUndefined();
    expect(() => optionalString({ note: 3 }, 'note')).toThrow(InvalidDataError);
  });

  it('checks numbers that must be 0 or more', () => {
    expect(requiredNonNegativeNumber({ at: 1.5 }, 'at')).toBe(1.5);
    expect(() => requiredNonNegativeNumber({ at: -1 }, 'at')).toThrow(InvalidDataError);
    expect(() => requiredNonNegativeNumber({ at: '1' }, 'at')).toThrow(InvalidDataError);
    expect(() => requiredNonNegativeNumber({ at: Number.NaN }, 'at')).toThrow(InvalidDataError);
  });

  it('checks lists', () => {
    expect(requiredArray({ steps: [] }, 'steps')).toEqual([]);
    expect(() => requiredArray({ steps: {} }, 'steps')).toThrow(InvalidDataError);
  });
});

describe('parseListSkippingInvalid', () => {
  const parseNumber = (value: unknown) => {
    if (typeof value !== 'number') throw new InvalidDataError('not a number');
    return value;
  };

  it('returns an empty list when nothing is stored', () => {
    expect(parseListSkippingInvalid(undefined, parseNumber, 'number')).toEqual([]);
  });

  it('skips broken items and non-lists', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(parseListSkippingInvalid([1, 'x', 2], parseNumber, 'number')).toEqual([1, 2]);
    expect(parseListSkippingInvalid({}, parseNumber, 'number')).toEqual([]);
  });
});
