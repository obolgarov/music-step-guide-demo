import { describe, expect, it } from 'vitest';
import type { DanceStepId } from '../../catalog';
import type { TrackId } from '../../media';
import { seconds } from '../../shared';
import { Choreography, ChoreographyRuleError } from '../Choreography';
import type { SongSectionId } from '../SongSection';
import type { PlacementId } from '../StepPlacement';

const trackId = 'track-1' as TrackId;
const basic = 'basic' as DanceStepId;
const turn = 'turn' as DanceStepId;

function choreographyWithSteps(...times: number[]): Choreography {
  return times.reduce(
    (choreography, time) => choreography.addStep({ at: seconds(time), danceStepId: basic }),
    Choreography.empty(trackId),
  );
}

function stepTimes(choreography: Choreography): number[] {
  return choreography.steps.map((step) => step.at);
}

describe('Choreography', () => {
  describe('steps', () => {
    it('starts empty', () => {
      const choreography = Choreography.empty(trackId);
      expect(choreography.trackId).toBe(trackId);
      expect(choreography.steps).toEqual([]);
      expect(choreography.songSections).toEqual([]);
    });

    it('adds steps with new ids and keeps them sorted by time', () => {
      const choreography = choreographyWithSteps(12, 4, 8);

      expect(stepTimes(choreography)).toEqual([4, 8, 12]);
      expect(new Set(choreography.steps.map((step) => step.id)).size).toBe(3);
    });

    it('allows an unnamed step (no dance step chosen)', () => {
      const choreography = Choreography.empty(trackId).addStep({ at: seconds(3) });
      expect(choreography.steps[0]?.danceStepId).toBeUndefined();
    });

    it('never changes the original choreography', () => {
      const original = choreographyWithSteps(4);
      const changed = original.addStep({ at: seconds(8) });

      expect(stepTimes(original)).toEqual([4]);
      expect(stepTimes(changed)).toEqual([4, 8]);
    });

    it('moves a step and re-sorts', () => {
      const choreography = choreographyWithSteps(4, 8);
      const firstStep = choreography.steps[0]!;

      const moved = choreography.updateStep(firstStep.id, { at: seconds(10) });

      expect(stepTimes(moved)).toEqual([8, 10]);
      expect(moved.steps[1]?.id).toBe(firstStep.id);
    });

    it('changes the dance step, and can make a step unnamed', () => {
      const choreography = choreographyWithSteps(4);
      const stepId = choreography.steps[0]!.id;

      const changed = choreography.updateStep(stepId, { danceStepId: turn });
      expect(changed.steps[0]?.danceStepId).toBe(turn);

      const unnamed = changed.updateStep(stepId, { danceStepId: undefined });
      expect(unnamed.steps[0]?.danceStepId).toBeUndefined();
      expect(unnamed.steps[0]?.at).toBe(4);
    });

    it('trims notes and drops empty ones', () => {
      const choreography = Choreography.empty(trackId).addStep({
        at: seconds(1),
        note: '  left foot first ',
      });
      const stepId = choreography.steps[0]!.id;
      expect(choreography.steps[0]?.note).toBe('left foot first');

      const withoutNote = choreography.updateStep(stepId, { note: '   ' });
      expect(withoutNote.steps[0]).not.toHaveProperty('note');
    });

    it('removes a step', () => {
      const choreography = choreographyWithSteps(4, 8);
      const removed = choreography.removeStep(choreography.steps[0]!.id);
      expect(stepTimes(removed)).toEqual([8]);
    });

    it('rejects changes to a step that does not exist', () => {
      const choreography = choreographyWithSteps(4);
      const unknownId = 'nope' as PlacementId;

      expect(() => choreography.updateStep(unknownId, { at: seconds(1) })).toThrow(
        ChoreographyRuleError,
      );
      expect(() => choreography.removeStep(unknownId)).toThrow(ChoreographyRuleError);
    });
  });

  describe('active and next step', () => {
    const choreography = choreographyWithSteps(4, 8, 12);

    it('has no active step before the first step', () => {
      expect(choreography.activeStepAt(seconds(3.9))).toBeUndefined();
    });

    it('treats the most recently started step as active, even long after it started', () => {
      expect(choreography.activeStepAt(seconds(4))?.at).toBe(4);
      expect(choreography.activeStepAt(seconds(7.9))?.at).toBe(4);
      expect(choreography.activeStepAt(seconds(500))?.at).toBe(12);
    });

    it('finds the next step strictly after a time', () => {
      expect(choreography.nextStepAfter(seconds(0))?.at).toBe(4);
      expect(choreography.nextStepAfter(seconds(4))?.at).toBe(8);
      expect(choreography.nextStepAfter(seconds(12))).toBeUndefined();
    });
  });

  describe('song sections', () => {
    const withIntroAndVerse = Choreography.empty(trackId)
      .addSongSection({ name: 'Verse 1', start: seconds(10), end: seconds(30) })
      .addSongSection({ name: 'Intro', start: seconds(0), end: seconds(10) });

    it('adds song sections and keeps them sorted by start time', () => {
      expect(withIntroAndVerse.songSections.map((section) => section.name)).toEqual([
        'Intro',
        'Verse 1',
      ]);
    });

    it('finds the song section playing at a time; the end belongs to the next section', () => {
      expect(withIntroAndVerse.songSectionAt(seconds(5))?.name).toBe('Intro');
      expect(withIntroAndVerse.songSectionAt(seconds(10))?.name).toBe('Verse 1');
      expect(withIntroAndVerse.songSectionAt(seconds(30))).toBeUndefined();
    });

    it('updates and removes a song section', () => {
      const intro = withIntroAndVerse.songSections[0]!;

      const renamed = withIntroAndVerse.updateSongSection(intro.id, { name: 'Opening' });
      expect(renamed.songSections[0]?.name).toBe('Opening');

      const removed = renamed.removeSongSection(intro.id);
      expect(removed.songSections.map((section) => section.name)).toEqual(['Verse 1']);
    });

    it('rejects overlapping song sections', () => {
      expect(() =>
        withIntroAndVerse.addSongSection({ name: 'Chorus', start: seconds(25), end: seconds(40) }),
      ).toThrow(ChoreographyRuleError);
    });

    it('rejects a song section that does not end after it starts', () => {
      expect(() =>
        Choreography.empty(trackId).addSongSection({
          name: 'Chorus',
          start: seconds(20),
          end: seconds(20),
        }),
      ).toThrow(ChoreographyRuleError);
    });

    it('rejects a song section without a name', () => {
      expect(() =>
        Choreography.empty(trackId).addSongSection({
          name: '  ',
          start: seconds(0),
          end: seconds(5),
        }),
      ).toThrow(ChoreographyRuleError);
    });

    it('rejects changes to a song section that does not exist', () => {
      expect(() => withIntroAndVerse.removeSongSection('nope' as SongSectionId)).toThrow(
        ChoreographyRuleError,
      );
    });
  });

  describe('plain data', () => {
    it('round-trips through toData and fromData', () => {
      const choreography = choreographyWithSteps(4, 8).addSongSection({
        name: 'Intro',
        start: seconds(0),
        end: seconds(10),
      });

      const copy = Choreography.fromData(choreography.toData());

      expect(copy.toData()).toEqual(choreography.toData());
    });

    it('sorts and checks the rules when loading data', () => {
      const data = choreographyWithSteps(8, 4).toData();
      data.steps.reverse();

      expect(stepTimes(Choreography.fromData(data))).toEqual([4, 8]);
      expect(() =>
        Choreography.fromData({
          ...data,
          songSections: [
            { id: 'a' as SongSectionId, name: 'A', start: seconds(0), end: seconds(10) },
            { id: 'b' as SongSectionId, name: 'B', start: seconds(5), end: seconds(15) },
          ],
        }),
      ).toThrow(ChoreographyRuleError);
    });
  });
});
