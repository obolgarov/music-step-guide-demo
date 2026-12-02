import type { DanceStepId } from './DanceStep';
import type { SongSection } from './SongSection';
import type { StepPlacement, StepTime } from './StepPlacement';

/** The track a choreography is for (choreography's own name for it; see fromMedia.ts). */
export type TrackId = string;

/** Thrown when a change would break one of the choreography's rules. */
export class ChoreographyRuleError extends Error {
  override name = 'ChoreographyRuleError';
}

/** The plain-data form of a choreography, used for storage and built-in data files. */
export interface ChoreographyData {
  trackId: TrackId;
  steps: StepPlacement[];
  songSections: SongSection[];
}

export type NewStep = Omit<StepPlacement, 'id'>;
export type StepChanges = Partial<NewStep>;
export type NewSongSection = Omit<SongSection, 'id'>;
export type SongSectionChanges = Partial<NewSongSection>;

/**
 * Everything planned for one track: its step placements and its song sections.
 *
 * Rules (checked on every change):
 * - all times are numbers >= 0
 * - steps are kept sorted by time
 * - song sections are kept sorted, have a name, end after they start, and don't overlap
 *
 * A choreography is immutable: every change returns a new Choreography.
 */
export class Choreography {
  private constructor(
    readonly trackId: TrackId,
    readonly steps: readonly StepPlacement[],
    readonly songSections: readonly SongSection[],
  ) {}

  static empty(trackId: TrackId): Choreography {
    return new Choreography(trackId, [], []);
  }

  static fromData(data: ChoreographyData): Choreography {
    return Choreography.validated(data.trackId, data.steps, data.songSections);
  }

  toData(): ChoreographyData {
    return {
      trackId: this.trackId,
      steps: [...this.steps],
      songSections: [...this.songSections],
    };
  }

  // --- Steps ---

  addStep(newStep: NewStep): Choreography {
    const step: StepPlacement = { id: crypto.randomUUID(), ...newStep };
    return this.withSteps([...this.steps, step]);
  }

  /** Changes a step's time, dance step or note. Set `danceStepId: undefined` to make it unnamed. */
  updateStep(placementId: StepPlacement['id'], changes: StepChanges): Choreography {
    this.findStepOrThrow(placementId);
    return this.withSteps(
      this.steps.map((step) => (step.id === placementId ? { ...step, ...changes } : step)),
    );
  }

  removeStep(placementId: StepPlacement['id']): Choreography {
    this.findStepOrThrow(placementId);
    return this.withSteps(this.steps.filter((step) => step.id !== placementId));
  }

  /** How many step placements use a dance step. */
  countStepsUsing(danceStepId: DanceStepId): number {
    return this.steps.filter((step) => step.danceStepId === danceStepId).length;
  }

  /**
   * Makes every placement of a dance step unnamed (e.g. when the dance step is deleted from the
   * catalog), so the timing of those steps isn't lost.
   */
  unnameStepsUsing(danceStepId: DanceStepId): Choreography {
    return this.withSteps(
      this.steps.map((step) =>
        step.danceStepId === danceStepId
          ? { id: step.id, at: step.at, ...(step.note !== undefined && { note: step.note }) }
          : step,
      ),
    );
  }

  /** The most recently started step: the last one at or before `time`. */
  activeStepAt(time: StepTime): StepPlacement | undefined {
    return this.steps.findLast((step) => step.at <= time);
  }

  /** The first step that starts after `time`. */
  nextStepAfter(time: StepTime): StepPlacement | undefined {
    return this.steps.find((step) => step.at > time);
  }

  // --- Song sections ---

  addSongSection(newSongSection: NewSongSection): Choreography {
    const songSection: SongSection = { id: crypto.randomUUID(), ...newSongSection };
    return this.withSongSections([...this.songSections, songSection]);
  }

  updateSongSection(songSectionId: SongSection['id'], changes: SongSectionChanges): Choreography {
    this.findSongSectionOrThrow(songSectionId);
    return this.withSongSections(
      this.songSections.map((songSection) =>
        songSection.id === songSectionId ? { ...songSection, ...changes } : songSection,
      ),
    );
  }

  removeSongSection(songSectionId: SongSection['id']): Choreography {
    this.findSongSectionOrThrow(songSectionId);
    return this.withSongSections(
      this.songSections.filter((songSection) => songSection.id !== songSectionId),
    );
  }

  /** The song section playing at `time`, if any. A section's end time belongs to the next one. */
  songSectionAt(time: StepTime): SongSection | undefined {
    return this.songSections.find(
      (songSection) => songSection.start <= time && time < songSection.end,
    );
  }

  // --- Internals ---

  private withSteps(steps: readonly StepPlacement[]): Choreography {
    return Choreography.validated(this.trackId, steps, this.songSections);
  }

  private withSongSections(songSections: readonly SongSection[]): Choreography {
    return Choreography.validated(this.trackId, this.steps, songSections);
  }

  private findStepOrThrow(placementId: StepPlacement['id']): StepPlacement {
    const step = this.steps.find((candidate) => candidate.id === placementId);
    if (!step) throw new ChoreographyRuleError(`No step placement with id "${placementId}"`);
    return step;
  }

  private findSongSectionOrThrow(songSectionId: SongSection['id']): SongSection {
    const songSection = this.songSections.find((candidate) => candidate.id === songSectionId);
    if (!songSection) throw new ChoreographyRuleError(`No song section with id "${songSectionId}"`);
    return songSection;
  }

  private static validated(
    trackId: TrackId,
    steps: readonly StepPlacement[],
    songSections: readonly SongSection[],
  ): Choreography {
    checkTimes(steps, songSections);
    const sortedSteps = [...steps].map(withTidyNote).sort((a, b) => a.at - b.at);
    const sortedSongSections = [...songSections].sort((a, b) => a.start - b.start);
    checkSongSectionRules(sortedSongSections);
    return new Choreography(trackId, sortedSteps, sortedSongSections);
  }
}

function checkTimes(steps: readonly StepPlacement[], songSections: readonly SongSection[]): void {
  const times = [
    ...steps.map((step) => step.at),
    ...songSections.flatMap((songSection) => [songSection.start, songSection.end]),
  ];
  if (times.some((time) => !Number.isFinite(time) || time < 0)) {
    throw new ChoreographyRuleError('Times must be numbers of seconds, 0 or more');
  }
}

/** Trims a note and drops it when it's empty, so "no note" has only one representation. */
function withTidyNote(step: StepPlacement): StepPlacement {
  const { note, ...stepWithoutNote } = step;
  const tidyNote = note?.trim();
  return tidyNote ? { ...stepWithoutNote, note: tidyNote } : stepWithoutNote;
}

function checkSongSectionRules(sortedSongSections: readonly SongSection[]): void {
  sortedSongSections.forEach((songSection, index) => {
    if (songSection.name.trim() === '') {
      throw new ChoreographyRuleError('A song section needs a name');
    }
    if (songSection.end <= songSection.start) {
      throw new ChoreographyRuleError(
        `Song section "${songSection.name}" must end after it starts`,
      );
    }
    const previous = sortedSongSections[index - 1];
    if (previous && songSection.start < previous.end) {
      throw new ChoreographyRuleError(
        `Song sections "${previous.name}" and "${songSection.name}" overlap`,
      );
    }
  });
}
