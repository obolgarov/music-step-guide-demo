import { trackIdFromMedia, type DanceStepId } from '@/domain/choreography';
import type { TrackId } from '@/domain/media';
import type { StepCatalogDependencies } from '../dependencies';

/** A track whose choreography uses a dance step, and how many times. */
export interface DanceStepUsage {
  trackId: TrackId;
  trackTitle: string;
  stepCount: number;
}

/** The tracks whose choreographies use a dance step (shown before deleting it). */
export async function findDanceStepUsage(
  dependencies: Pick<StepCatalogDependencies, 'trackLister' | 'choreographyRepository'>,
  danceStepId: DanceStepId,
): Promise<DanceStepUsage[]> {
  const tracks = await dependencies.trackLister.listTracks();
  const usages = await Promise.all(
    tracks.map(async (track) => {
      const choreography = await dependencies.choreographyRepository.getChoreography(
        trackIdFromMedia(track.id),
      );
      return {
        trackId: track.id,
        trackTitle: track.title,
        stepCount: choreography.countStepsUsing(danceStepId),
      };
    }),
  );
  return usages.filter((usage) => usage.stepCount > 0);
}

/**
 * Deletes a dance step the user added. Its placements in every choreography stay in place as
 * unnamed steps, so no timing work is lost. Built-in dance steps can't be deleted.
 */
export async function deleteDanceStep(
  dependencies: StepCatalogDependencies,
  danceStepId: DanceStepId,
): Promise<void> {
  const danceStep = await dependencies.danceStepRepository.findDanceStep(danceStepId);
  if (danceStep?.origin === 'built-in') throw new Error("Built-in dance steps can't be deleted");

  const usages = await findDanceStepUsage(dependencies, danceStepId);
  for (const usage of usages) {
    const trackId = trackIdFromMedia(usage.trackId);
    const choreography = await dependencies.choreographyRepository.getChoreography(trackId);
    await dependencies.choreographyRepository.saveChoreography(
      choreography.unnameStepsUsing(danceStepId),
    );
  }
  await dependencies.danceStepRepository.deleteDanceStep(danceStepId);
}
