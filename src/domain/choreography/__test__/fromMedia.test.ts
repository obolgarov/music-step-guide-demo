import { describe, expect, it } from 'vitest';
import { stepTimeFromMedia, stepTimeToMedia, trackIdFromMedia } from '../fromMedia';

describe('translations from the media domain', () => {
  it('converts playback time to step time and back', () => {
    expect(stepTimeFromMedia(12.5)).toBe(12.5);
    expect(stepTimeToMedia(stepTimeFromMedia(42))).toBe(42);
  });

  it("converts a media track id to choreography's track id", () => {
    expect(trackIdFromMedia('danzarin')).toBe('danzarin');
  });
});
