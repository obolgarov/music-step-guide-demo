import { describe, expect, it } from 'vitest';
import { InvalidDataError } from '@/shared/dataChecks';
import { parseChoreographyData } from '../parseChoreographyData';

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
