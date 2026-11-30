import type { Choreography, SongSection, StepPlacement, StepTime } from '@/domain/choreography';

/** How a step card looks relative to the playhead. */
export type StepCardState = 'past' | 'active' | 'next' | 'upcoming';

export type StepReelItem =
  | { kind: 'song-section'; songSection: SongSection }
  | { kind: 'step'; step: StepPlacement; state: StepCardState };

/**
 * The step reel's contents at a playhead time: a card per step placement, in time order, with a
 * divider where each song section starts. When a step and a song section start at the same time,
 * the divider comes first.
 */
export function stepReelItems(choreography: Choreography, playhead: StepTime): StepReelItem[] {
  const activeStep = choreography.activeStepAt(playhead);
  const nextStep = choreography.nextStepAfter(playhead);

  const stateOf = (step: StepPlacement): StepCardState => {
    if (step.id === activeStep?.id) return 'active';
    if (step.id === nextStep?.id) return 'next';
    return step.at <= playhead ? 'past' : 'upcoming';
  };

  const timed = [
    ...choreography.songSections.map((songSection) => ({
      at: songSection.start,
      order: 0,
      item: { kind: 'song-section', songSection } as const,
    })),
    ...choreography.steps.map((step) => ({
      at: step.at,
      order: 1,
      item: { kind: 'step', step, state: stateOf(step) } as const,
    })),
  ];

  return timed.sort((a, b) => a.at - b.at || a.order - b.order).map(({ item }) => item);
}

/** Whole seconds until the next step starts, rounded up ("in 3s"). */
export function secondsUntil(step: StepPlacement, playhead: StepTime): number {
  return Math.max(0, Math.ceil(step.at - playhead));
}
