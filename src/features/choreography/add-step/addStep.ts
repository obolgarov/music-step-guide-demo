import type { Choreography, NewStep, StepPlacement, StepTime } from '@/domain/choreography';
import type { ChoreographyRepository } from '../data/ChoreographyRepository';

/** Places a step in the track and saves the choreography. */
export async function addStep(
  choreographyRepository: ChoreographyRepository,
  choreography: Choreography,
  newStep: NewStep,
): Promise<Choreography> {
  const updated = choreography.addStep(newStep);
  await choreographyRepository.saveChoreography(updated);
  return updated;
}

/**
 * Where "Add step after" places a new step: halfway to the next step, or 2 seconds later when
 * there is no next step. The user can adjust it in the step editor.
 */
export function timeForStepAfter(choreography: Choreography, step: StepPlacement): StepTime {
  const next = choreography.nextStepAfter(step.at);
  return next ? Math.round(((step.at + next.at) / 2) * 10) / 10 : step.at + 2;
}
