import type {
  Choreography,
  NewStep,
  PlacementId,
  StepChanges,
  StepTime,
  TrackId,
} from '@/domain/choreography';
import { addStep } from '../add-step/addStep';
import type { ChoreographyRepository } from '../data/ChoreographyRepository';
import { deleteStep } from '../delete-step/deleteStep';
import { editStep } from '../edit-step/editStep';
import { moveStep } from '../move-step/moveStep';
import { resetChoreography } from '../reset-choreography/resetChoreography';

/**
 * The choreography of the track being practised, as reactive state for the views. Runs the
 * choreography use cases; every change is saved straight away (for a built-in track, the first
 * change creates its override).
 */
export class TrackChoreography {
  choreography: Choreography;
  /** True when this built-in track's choreography has been changed (so it can be reset). */
  hasOverride: boolean;
  /** Why the last change couldn't be saved, if it couldn't. */
  problem = $state('');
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

  addStep(newStep: NewStep): Promise<void> {
    return this.change((choreography) =>
      addStep(this.choreographyRepository, choreography, newStep),
    );
  }

  editStep(placementId: PlacementId, changes: StepChanges): Promise<void> {
    return this.change((choreography) =>
      editStep(this.choreographyRepository, choreography, placementId, changes),
    );
  }

  moveStep(placementId: PlacementId, time: StepTime): Promise<void> {
    return this.change((choreography) =>
      moveStep(this.choreographyRepository, choreography, placementId, time),
    );
  }

  deleteStep(placementId: PlacementId): Promise<void> {
    return this.change((choreography) =>
      deleteStep(this.choreographyRepository, choreography, placementId),
    );
  }

  async resetToDefault(): Promise<void> {
    await this.run(async () => {
      this.choreography = await resetChoreography(
        this.choreographyRepository,
        this.choreography.trackId,
      );
      this.hasOverride = false;
    });
  }

  /** Applies and saves a change; on success the edited choreography becomes the current one. */
  private change(useCase: (choreography: Choreography) => Promise<Choreography>): Promise<void> {
    return this.run(async () => {
      this.choreography = await useCase(this.choreography);
      this.hasOverride = this.hasDefault;
    });
  }

  private async run(action: () => Promise<void>): Promise<void> {
    try {
      await action();
      this.problem = '';
    } catch (error) {
      this.problem = error instanceof Error ? error.message : 'The change could not be saved.';
    }
  }
}
