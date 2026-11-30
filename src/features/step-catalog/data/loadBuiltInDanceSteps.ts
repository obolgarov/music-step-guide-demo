import type { DanceStep } from '@/domain/choreography';
import builtInDanceStepsFile from './built-in/dance-steps.json';
import { parseDanceStep } from './parseDanceStep';

/** The dance steps that ship with the app. Their images are in public/built-in/step-images/. */
export function loadBuiltInDanceSteps(): DanceStep[] {
  return builtInDanceStepsFile.map((danceStep) => parseDanceStep(danceStep, 'built-in'));
}
