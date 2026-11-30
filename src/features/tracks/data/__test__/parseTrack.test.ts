import { describe, expect, it } from 'vitest';
import { InvalidDataError } from '@/shared/dataChecks';
import { parseTrack } from '../parseTrack';

describe('parseTrack', () => {
  it('parses a YouTube track and sets its origin', () => {
    expect(
      parseTrack({ id: 't', title: 'Song', source: { kind: 'youtube', videoId: 'abc' } }, 'user'),
    ).toEqual({
      id: 't',
      title: 'Song',
      source: { kind: 'youtube', videoId: 'abc' },
      origin: 'user',
    });
  });

  it('rejects missing fields and unknown source kinds', () => {
    expect(() =>
      parseTrack({ id: 't', source: { kind: 'youtube', videoId: 'a' } }, 'user'),
    ).toThrow(InvalidDataError);
    expect(() => parseTrack({ id: 't', title: 'Song', source: { kind: 'vinyl' } }, 'user')).toThrow(
      InvalidDataError,
    );
    expect(() => parseTrack('not an object', 'user')).toThrow(InvalidDataError);
  });
});
