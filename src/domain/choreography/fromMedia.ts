/**
 * Translations between the media domain's types and the choreography domain's own types.
 * Choreography depends on media (it's written for a track and its time), so it owns these.
 * Use them wherever values cross between the two domains.
 */
import type { Seconds, TrackId as MediaTrackId } from '@/domain/media';
import type { TrackId } from './Choreography';
import type { StepTime } from './StepPlacement';

export const trackIdFromMedia = (trackId: MediaTrackId): TrackId => trackId;

export const stepTimeFromMedia = (time: Seconds): StepTime => time;

export const stepTimeToMedia = (time: StepTime): Seconds => time;
