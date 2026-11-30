import type {
  Choreography,
  NewSongSection,
  NewStep,
  PlacementId,
  SongSectionChanges,
  SongSectionId,
  StepChanges,
  StepTime,
  TrackId,
} from '@/domain/choreography';
import { addSongSection } from '../add-song-section/addSongSection';
import { addStep } from '../add-step/addStep';
import type { ChoreographyRepository } from '../data/ChoreographyRepository';
import { deleteSongSection } from '../delete-song-section/deleteSongSection';
import { deleteStep } from '../delete-step/deleteStep';
import { editSongSection } from '../edit-song-section/editSongSection';
import { editStep } from '../edit-step/editStep';
import { moveStep } from '../move-step/moveStep';
import { resetChoreography } from '../reset-choreography/resetChoreography';

/**
 * Why a change couldn't be made (e.g. song sections would overlap), or undefined when it was made.
 * Each view shows the problems of the changes it asked for.
 */
export type ChangeProblem = string | undefined;

/**
 * The choreography of the track being practised, as reactive state for the views. Runs the
 * choreography use cases; every change is saved straight away (for a built-in track, the first
 * change creates its override). A change that isn't allowed leaves the choreography as it was and
 * returns the problem.
 */
export class TrackChoreography {
  choreography: Choreography;
  /** True when this built-in track's choreography has been changed (so it can be reset). */
  hasOverride: boolean;
  /** True for built-in tracks, which have a default choreography to reset to. */
  readonly hasDefault: boolean;

  private constructor(
    private readonly choreographyRepository: ChoreographyRepository,
    choreography: Choreography,
    { hasDefault, hasOverride }: { hasDefault: boolean; hasOverride: boolean },
  ) {
    // Immutable, so it's replaced on every change rather than changed in place.
    this.choreography = $state.raw(choreography);
    this.hasOverride = $state(hasOverride);
    this.hasDefault = hasDefault;
  }

  static async load(
    choreographyRepository: ChoreographyRepository,
    trackId: TrackId,
  ): Promise<TrackChoreography> {
    const [choreography, hasOverride] = await Promise.all([
      choreographyRepository.getChoreography(trackId),
      choreographyRepository.hasOverride(trackId),
    ]);
    return new TrackChoreography(choreographyRepository, choreography, {
      hasDefault: choreographyRepository.hasDefault(trackId),
      hasOverride,
    });
  }

  addStep(newStep: NewStep): Promise<ChangeProblem> {
    return this.change((choreography) =>
      addStep(this.choreographyRepository, choreography, newStep),
    );
  }

  editStep(placementId: PlacementId, changes: StepChanges): Promise<ChangeProblem> {
    return this.change((choreography) =>
      editStep(this.choreographyRepository, choreography, placementId, changes),
    );
  }

  moveStep(placementId: PlacementId, time: StepTime): Promise<ChangeProblem> {
    return this.change((choreography) =>
      moveStep(this.choreographyRepository, choreography, placementId, time),
    );
  }

  deleteStep(placementId: PlacementId): Promise<ChangeProblem> {
    return this.change((choreography) =>
      deleteStep(this.choreographyRepository, choreography, placementId),
    );
  }

  addSongSection(newSongSection: NewSongSection): Promise<ChangeProblem> {
    return this.change((choreography) =>
      addSongSection(this.choreographyRepository, choreography, newSongSection),
    );
  }

  editSongSection(
    songSectionId: SongSectionId,
    changes: SongSectionChanges,
  ): Promise<ChangeProblem> {
    return this.change((choreography) =>
      editSongSection(this.choreographyRepository, choreography, songSectionId, changes),
    );
  }

  deleteSongSection(songSectionId: SongSectionId): Promise<ChangeProblem> {
    return this.change((choreography) =>
      deleteSongSection(this.choreographyRepository, choreography, songSectionId),
    );
  }

  resetToDefault(): Promise<ChangeProblem> {
    return this.run(async () => {
      this.choreography = await resetChoreography(
        this.choreographyRepository,
        this.choreography.trackId,
      );
      this.hasOverride = false;
    });
  }

  /** Applies and saves a change; on success the edited choreography becomes the current one. */
  private change(
    useCase: (choreography: Choreography) => Promise<Choreography>,
  ): Promise<ChangeProblem> {
    return this.run(async () => {
      this.choreography = await useCase(this.choreography);
      this.hasOverride = this.hasDefault;
    });
  }

  private async run(action: () => Promise<void>): Promise<ChangeProblem> {
    try {
      await action();
      return undefined;
    } catch (error) {
      return error instanceof Error ? error.message : 'The change could not be saved.';
    }
  }
}
