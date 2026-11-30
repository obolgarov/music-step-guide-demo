import type { DanceStepId } from '../catalog';
import type { Brand, Seconds } from '../shared';

export type PlacementId = Brand<string, 'PlacementId'>;

/**
 * A point in a track where a step starts ("Turn at 0:18").
 * A step has only a start time, never a duration: gaps between steps are normal.
 * Without a dance step it is an "unnamed step": just a marked point, to fill in later or not.
 */
export interface StepPlacement {
  readonly id: PlacementId;
  readonly at: Seconds;
  readonly danceStepId?: DanceStepId;
  readonly note?: string;
}
