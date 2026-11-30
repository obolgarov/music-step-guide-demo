import { trackIdFromMedia, type DanceStep } from '@/domain/choreography';
import type { Track, TrackId } from '@/domain/media';
import { TrackChoreography } from '@/features/choreography';
import type { TracksDependencies } from '../dependencies';

export type TrackPageData =
  | {
      kind: 'found';
      track: Track;
      trackChoreography: TrackChoreography;
      danceSteps: DanceStep[];
    }
  | { kind: 'not-found' };

/** Everything the track page shows: the track, its choreography and the dance steps. */
export async function loadTrackPage(
  repositories: Pick<
    TracksDependencies,
    'trackRepository' | 'choreographyRepository' | 'danceStepRepository'
  >,
  trackId: TrackId,
): Promise<TrackPageData> {
  const track = await repositories.trackRepository.findTrack(trackId);
  if (!track) return { kind: 'not-found' };

  const [trackChoreography, danceSteps] = await Promise.all([
    TrackChoreography.load(repositories.choreographyRepository, trackIdFromMedia(track.id)),
    repositories.danceStepRepository.listDanceSteps(),
  ]);
  return { kind: 'found', track, trackChoreography, danceSteps };
}
