import { describe, expect, it } from 'vitest';
import { Choreography } from '@/domain/choreography';
import { loadBuiltInData } from '../createDependencies';

/** Checks that the features' built-in data files are valid and consistent with each other. */
describe('built-in data', () => {
  const { tracks, danceSteps, defaultChoreographies } = loadBuiltInData();

  it('has tracks, dance steps and default choreographies', () => {
    expect(tracks.length).toBeGreaterThan(0);
    expect(danceSteps.length).toBeGreaterThan(0);
    expect(defaultChoreographies.length).toBeGreaterThan(0);
  });

  it('uses unique ids', () => {
    const unique = (ids: string[]) => new Set(ids).size === ids.length;
    expect(unique(tracks.map((track) => track.id))).toBe(true);
    expect(unique(danceSteps.map((danceStep) => danceStep.id))).toBe(true);
  });

  it('marks everything as built-in', () => {
    expect([...tracks, ...danceSteps].every((item) => item.origin === 'built-in')).toBe(true);
  });

  it('has an image file for every dance step', () => {
    // Lists the files in public/built-in/ (without loading them).
    const publicFiles = Object.keys(import.meta.glob('/public/built-in/**/*'));
    for (const danceStep of danceSteps) {
      expect(publicFiles).toContain(`/public/${danceStep.image.url}`);
    }
  });

  describe.each(defaultChoreographies.map((data) => [data.trackId, data] as const))(
    'default choreography for "%s"',
    (_trackId, data) => {
      it('belongs to a built-in track', () => {
        expect(tracks.map((track) => track.id)).toContain(data.trackId);
      });

      it('follows the choreography rules', () => {
        expect(() => Choreography.fromData(data)).not.toThrow();
      });

      it('only uses dance steps from the built-in catalog', () => {
        const danceStepIds = new Set(danceSteps.map((danceStep) => danceStep.id));
        for (const step of data.steps) {
          if (step.danceStepId) expect(danceStepIds).toContain(step.danceStepId);
        }
      });

      it('uses unique ids for its steps and song sections', () => {
        const ids = [...data.steps, ...data.songSections].map((item) => item.id);
        expect(new Set(ids).size).toBe(ids.length);
      });
    },
  );
});
