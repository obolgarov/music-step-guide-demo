import type { DanceStepId } from './DanceStep';

export type PlacementId = string;

/** Seconds from the start of the track. */
export type StepTime = number;

/**
 * A point in a track where a step starts ("Turn at 0:18").
 * A step has only a start time, never a duration: gaps between steps are normal.
 * Without a dance step it is an "unnamed step": just a marked point, to fill in later or not.
 */
export interface StepPlacement {
  readonly id: PlacementId;
  readonly at: StepTime;
  readonly danceStepId?: DanceStepId;
  readonly note?: string;
}
