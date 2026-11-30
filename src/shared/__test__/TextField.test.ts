import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import TextField from '../ui/TextField.svelte';

describe('TextField', () => {
  it('is an input named by its label', async () => {
    render(TextField, { props: { label: 'Title', placeholder: 'Song name' } });

    const input = screen.getByLabelText('Title');
    expect(input).toHaveAttribute('placeholder', 'Song name');
    await userEvent.type(input, 'My song');
    expect(input).toHaveValue('My song');
  });

  it('can hide its label visually and mark itself invalid', () => {
    render(TextField, { props: { label: 'Title', isLabelHidden: true, isInvalid: true } });

    expect(screen.getByText('Title')).toHaveClass('visually-hidden');
    expect(screen.getByLabelText('Title')).toHaveAttribute('aria-invalid', 'true');
  });
});
