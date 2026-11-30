import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import Sheet from '../ui/Sheet.svelte';

const body = createRawSnippet(() => ({ render: () => '<p>Sheet content</p>' }));

describe('Sheet', () => {
  it('shows its title and content while open', () => {
    render(Sheet, { props: { open: true, title: 'Edit step', onClose: vi.fn(), children: body } });

    expect(screen.getByRole('dialog', { name: 'Edit step' })).toBeInTheDocument();
    expect(screen.getByText('Sheet content')).toBeInTheDocument();
  });

  it('renders nothing visible while closed', () => {
    render(Sheet, { props: { open: false, title: 'Edit step', onClose: vi.fn(), children: body } });
    expect(screen.queryByText('Sheet content')).not.toBeInTheDocument();
  });

  it('asks to close from its close button', async () => {
    const onClose = vi.fn();
    render(Sheet, { props: { open: true, title: 'Edit step', onClose, children: body } });

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(onClose).toHaveBeenCalledOnce();
  });
});
