import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import Button from '../ui/Button.svelte';

const label = (text: string) => createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));

describe('Button', () => {
  it('is a plain button by default and passes on its attributes', async () => {
    const onclick = vi.fn();
    render(Button, { props: { children: label('Save'), onclick } });

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    expect(onclick).toHaveBeenCalledOnce();
  });

  it('can be a submit button, and disabled', () => {
    render(Button, {
      props: { children: label('Add'), type: 'submit', disabled: true, variant: 'primary' },
    });

    const button = screen.getByRole('button', { name: 'Add' });
    expect(button).toHaveAttribute('type', 'submit');
    expect(button).toBeDisabled();
  });
});
