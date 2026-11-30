export type DanceStepId = string;

/** Where a dance step's image comes from. */
export type ImageSource = { kind: 'url'; url: string };

/** An entry in the step catalog: a move with a name, an image and a description. */
export interface DanceStep {
  id: DanceStepId;
  name: string;
  description: string;
  image: ImageSource;
  /** Built-in dance steps ship with the app; user dance steps were added. */
  origin: 'built-in' | 'user';
}
