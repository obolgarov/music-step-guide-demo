import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { DanceStep } from '@/domain/choreography';
import StepPicker from '../StepPicker.svelte';

const danceStep = (id: string, name: string): DanceStep => ({
  id,
  name,
  description: '',
  image: { kind: 'url', url: `${id}.svg` },
  origin: 'built-in',
});
const danceSteps = [danceStep('turn', 'Pivot Turn'), danceStep('box', 'Box Step')];

describe('StepPicker', () => {
  it('offers "No step" and every dance step, with the current choice selected', () => {
    render(StepPicker, { props: { danceSteps, selectedId: 'box' } });

    expect(screen.getByRole('radio', { name: 'No step (unnamed)' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Pivot Turn' })).not.toBeChecked();
    expect(screen.getByRole('radio', { name: 'Box Step' })).toBeChecked();
  });

  it('filters the steps by name', async () => {
    render(StepPicker, { props: { danceSteps } });

    await userEvent.type(screen.getByLabelText('Search steps'), 'box');

    expect(screen.getByRole('radio', { name: 'Box Step' })).toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'Pivot Turn' })).not.toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'No step (unnamed)' })).toBeInTheDocument();
  });

  it('says when nothing matches', async () => {
    render(StepPicker, { props: { danceSteps } });
    await userEvent.type(screen.getByLabelText('Search steps'), 'moonwalk');
    expect(screen.getByText('No steps match “moonwalk”.')).toBeInTheDocument();
  });
});
