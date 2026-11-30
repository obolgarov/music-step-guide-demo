import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import type { DanceStep } from '@/domain/choreography';
import StepCard from '../StepCard.svelte';

const turn: DanceStep = {
  id: 'turn',
  name: 'Turn',
  description: 'Pivot on the right foot.',
  image: { kind: 'url', url: 'turn.svg' },
  origin: 'built-in',
};

function renderCard(props: Partial<ComponentProps<typeof StepCard>> = {}) {
  const onJump = vi.fn();
  render(StepCard, {
    props: {
      step: { id: 'p1', at: 12.4, danceStepId: 'turn' },
      danceStep: turn,
      cardState: 'upcoming',
      onJump,
      ...props,
    },
  });
  return { onJump };
}

describe('StepCard', () => {
  it('shows the dance step name with its time underneath', () => {
    renderCard();
    const card = screen.getByRole('button', { name: 'Turn at 0:12' });
    expect(card).toHaveTextContent('Turn');
    expect(card).toHaveTextContent('0:12');
    expect(card).not.toHaveTextContent('Pivot on the right foot.');
  });

  it('shows the description when active', () => {
    renderCard({ cardState: 'active' });
    const card = screen.getByRole('button', { name: 'Turn at 0:12, now' });
    expect(card).not.toHaveTextContent('Now');
    expect(card).toHaveTextContent('Pivot on the right foot.');
    expect(card).toHaveAttribute('aria-current', 'step');
  });

  it('shows a countdown for the next step', () => {
    renderCard({ cardState: 'next', secondsUntilStart: 3 });
    expect(screen.getByRole('button')).toHaveTextContent('0:12 · in 3s');
  });

  it('shows an unnamed step by its time, with its note', () => {
    renderCard({
      step: { id: 'p2', at: 28.1, note: 'Get ready' },
      danceStep: undefined,
    });
    const card = screen.getByRole('button', { name: 'Unnamed step at 0:28' });
    expect(card).toHaveTextContent('0:28');
    expect(card).toHaveTextContent('Get ready');
  });

  it('asks to jump when pressed', async () => {
    const { onJump } = renderCard();
    await userEvent.click(screen.getByRole('button'));
    expect(onJump).toHaveBeenCalledOnce();
  });
});
