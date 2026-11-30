import { trackIdFromMedia, type Choreography, type DanceStep } from '@/domain/choreography';
import type { Track, TrackId } from '@/domain/media';
import type { TracksDependencies } from '../dependencies';

export type TrackPageData =
  | { kind: 'found'; track: Track; choreography: Choreography; danceSteps: DanceStep[] }
  | { kind: 'not-found' };

/** Everything the track page shows: the track, its choreography and the dance steps it uses. */
export async function loadTrackPage(
  repositories: Pick<
    TracksDependencies,
    'trackRepository' | 'choreographyRepository' | 'danceStepRepository'
  >,
  trackId: TrackId,
): Promise<TrackPageData> {
  const track = await repositories.trackRepository.findTrack(trackId);
  if (!track) return { kind: 'not-found' };

  const [choreography, danceSteps] = await Promise.all([
    repositories.choreographyRepository.getChoreography(trackIdFromMedia(track.id)),
    repositories.danceStepRepository.listDanceSteps(),
  ]);
  return { kind: 'found', track, choreography, danceSteps };
}
