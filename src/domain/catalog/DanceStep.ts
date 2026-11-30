import type { Brand, Origin } from '../shared';

export type DanceStepId = Brand<string, 'DanceStepId'>;

/** Where a dance step's image comes from. Used only by the step catalog. */
export type ImageSource = { kind: 'url'; url: string };

/** An entry in the step catalog: a move with a name, an image and a description. */
export interface DanceStep {
  id: DanceStepId;
  name: string;
  description: string;
  image: ImageSource;
  origin: Origin;
}
