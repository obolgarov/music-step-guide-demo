import { describe, expect, it } from 'vitest';
import { createTestDependencies } from '@/test-support/renderWithDependencies';
import { loadTrackPage } from '../loadTrackPage';

describe('loadTrackPage', () => {
  it('loads a track with its choreography and the dance steps', async () => {
    const data = await loadTrackPage(await createTestDependencies(), 'danzarin');

    expect(data.kind).toBe('found');
    if (data.kind !== 'found') return;
    expect(data.track.title).toBe('Sexteto Mayor – Danzarín');
    expect(data.trackChoreography.choreography.trackId).toBe('danzarin');
    expect(data.trackChoreography.choreography.steps.length).toBeGreaterThan(0);
    expect(data.trackChoreography.hasDefault).toBe(true);
    expect(data.danceSteps.map((danceStep) => danceStep.id)).toContain('caminata');
  });

  it('reports a track that does not exist', async () => {
    expect(await loadTrackPage(await createTestDependencies(), 'missing')).toEqual({
      kind: 'not-found',
    });
  });
});
