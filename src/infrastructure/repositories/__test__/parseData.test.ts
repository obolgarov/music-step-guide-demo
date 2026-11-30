import { describe, expect, it, vi } from 'vitest';
import {
  InvalidDataError,
  parseChoreographyData,
  parseDanceStep,
  parseListSkippingInvalid,
  parseTrack,
} from '../parseData';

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

describe('parseDanceStep', () => {
  it('parses a dance step; the description is optional', () => {
    expect(
      parseDanceStep(
        { id: 's', name: 'Spin', image: { kind: 'url', url: 'spin.png' } },
        'built-in',
      ),
    ).toEqual({
      id: 's',
      name: 'Spin',
      description: '',
      image: { kind: 'url', url: 'spin.png' },
      origin: 'built-in',
    });
  });
});

describe('parseChoreographyData', () => {
  it('parses steps (named and unnamed) and song sections', () => {
    const data = parseChoreographyData({
      trackId: 't',
      steps: [
        { id: 'a', at: 1.5, danceStepId: 'spin', note: 'left' },
        { id: 'b', at: 3 },
      ],
      songSections: [{ id: 's', name: 'Intro', start: 0, end: 10 }],
    });

    expect(data.steps).toEqual([
      { id: 'a', at: 1.5, danceStepId: 'spin', note: 'left' },
      { id: 'b', at: 3 },
    ]);
    expect(data.songSections).toEqual([{ id: 's', name: 'Intro', start: 0, end: 10 }]);
  });

  it('rejects negative times', () => {
    expect(() =>
      parseChoreographyData({ trackId: 't', steps: [{ id: 'a', at: -1 }], songSections: [] }),
    ).toThrow(InvalidDataError);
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
