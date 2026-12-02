import { describe, expect, it } from 'vitest';
import { Choreography, ChoreographyRuleError } from '../Choreography';

const trackId = 'track-1';
const basic = 'basic';
const turn = 'turn';

function choreographyWithSteps(...times: number[]): Choreography {
  return times.reduce(
    (choreography, time) => choreography.addStep({ at: time, danceStepId: basic }),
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
      const choreography = Choreography.empty(trackId).addStep({ at: 3 });
      expect(choreography.steps[0]?.danceStepId).toBeUndefined();
    });

    it('never changes the original choreography', () => {
      const original = choreographyWithSteps(4);
      const changed = original.addStep({ at: 8 });

      expect(stepTimes(original)).toEqual([4]);
      expect(stepTimes(changed)).toEqual([4, 8]);
    });

    it('moves a step and re-sorts', () => {
      const choreography = choreographyWithSteps(4, 8);
      const firstStep = choreography.steps[0]!;

      const moved = choreography.updateStep(firstStep.id, { at: 10 });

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
        at: 1,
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

    it('rejects negative and non-numeric times', () => {
      const choreography = Choreography.empty(trackId);
      expect(() => choreography.addStep({ at: -1 })).toThrow(ChoreographyRuleError);
      expect(() => choreography.addStep({ at: Number.NaN })).toThrow(ChoreographyRuleError);
      expect(() => choreography.addSongSection({ name: 'Intro', start: -5, end: 5 })).toThrow(
        ChoreographyRuleError,
      );
    });

    it('rejects changes to a step that does not exist', () => {
      const choreography = choreographyWithSteps(4);
      const unknownId = 'nope';

      expect(() => choreography.updateStep(unknownId, { at: 1 })).toThrow(ChoreographyRuleError);
      expect(() => choreography.removeStep(unknownId)).toThrow(ChoreographyRuleError);
    });
  });

  describe('dance steps used in the choreography', () => {
    const choreography = Choreography.empty(trackId)
      .addStep({ at: 1, danceStepId: basic, note: 'start' })
      .addStep({ at: 2, danceStepId: turn })
      .addStep({ at: 3, danceStepId: basic });

    it('counts the steps using a dance step', () => {
      expect(choreography.countStepsUsing(basic)).toBe(2);
      expect(choreography.countStepsUsing('unused')).toBe(0);
    });

    it('makes the steps using a dance step unnamed, keeping their times and notes', () => {
      const updated = choreography.unnameStepsUsing(basic);

      expect(updated.countStepsUsing(basic)).toBe(0);
      expect(updated.steps.map((step) => [step.at, step.danceStepId, step.note])).toEqual([
        [1, undefined, 'start'],
        [2, turn, undefined],
        [3, undefined, undefined],
      ]);
      expect(updated.steps[0]).not.toHaveProperty('danceStepId');
    });
  });

  describe('active and next step', () => {
    const choreography = choreographyWithSteps(4, 8, 12);

    it('has no active step before the first step', () => {
      expect(choreography.activeStepAt(3.9)).toBeUndefined();
    });

    it('treats the most recently started step as active, even long after it started', () => {
      expect(choreography.activeStepAt(4)?.at).toBe(4);
      expect(choreography.activeStepAt(7.9)?.at).toBe(4);
      expect(choreography.activeStepAt(500)?.at).toBe(12);
    });

    it('finds the next step strictly after a time', () => {
      expect(choreography.nextStepAfter(0)?.at).toBe(4);
      expect(choreography.nextStepAfter(4)?.at).toBe(8);
      expect(choreography.nextStepAfter(12)).toBeUndefined();
    });
  });

  describe('song sections', () => {
    const withIntroAndVerse = Choreography.empty(trackId)
      .addSongSection({ name: 'Verse 1', start: 10, end: 30 })
      .addSongSection({ name: 'Intro', start: 0, end: 10 });

    it('adds song sections and keeps them sorted by start time', () => {
      expect(withIntroAndVerse.songSections.map((section) => section.name)).toEqual([
        'Intro',
        'Verse 1',
      ]);
    });

    it('finds the song section playing at a time; the end belongs to the next section', () => {
      expect(withIntroAndVerse.songSectionAt(5)?.name).toBe('Intro');
      expect(withIntroAndVerse.songSectionAt(10)?.name).toBe('Verse 1');
      expect(withIntroAndVerse.songSectionAt(30)).toBeUndefined();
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
        withIntroAndVerse.addSongSection({ name: 'Chorus', start: 25, end: 40 }),
      ).toThrow(ChoreographyRuleError);
    });

    it('rejects a song section that does not end after it starts', () => {
      expect(() =>
        Choreography.empty(trackId).addSongSection({
          name: 'Chorus',
          start: 20,
          end: 20,
        }),
      ).toThrow(ChoreographyRuleError);
    });

    it('rejects a song section without a name', () => {
      expect(() =>
        Choreography.empty(trackId).addSongSection({
          name: '  ',
          start: 0,
          end: 5,
        }),
      ).toThrow(ChoreographyRuleError);
    });

    it('rejects changes to a song section that does not exist', () => {
      expect(() => withIntroAndVerse.removeSongSection('nope')).toThrow(ChoreographyRuleError);
    });
  });

  describe('plain data', () => {
    it('round-trips through toData and fromData', () => {
      const choreography = choreographyWithSteps(4, 8).addSongSection({
        name: 'Intro',
        start: 0,
        end: 10,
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
            { id: 'a', name: 'A', start: 0, end: 10 },
            { id: 'b', name: 'B', start: 5, end: 15 },
          ],
        }),
      ).toThrow(ChoreographyRuleError);
    });
  });
});
