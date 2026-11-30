import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ActionMenu from '../ActionMenu.svelte';

function renderMenu() {
  const rename = vi.fn();
  const remove = vi.fn();
  render(ActionMenu, {
    props: {
      label: 'Actions for My song',
      items: [
        { label: 'Rename', onSelect: rename },
        { label: 'Delete', onSelect: remove, isDestructive: true },
      ],
    },
  });
  return { rename, remove, toggle: screen.getByRole('button', { name: 'Actions for My song' }) };
}

describe('ActionMenu', () => {
  it('is closed until its button is pressed', async () => {
    const { toggle } = renderMenu();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(toggle);

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
  });

  it('runs the chosen action and closes', async () => {
    const { toggle, rename } = renderMenu();

    await userEvent.click(toggle);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Rename' }));

    expect(rename).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('can be used with the keyboard', async () => {
    const { toggle, remove } = renderMenu();
    toggle.focus();

    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}'); // wraps around
    expect(screen.getByRole('menuitem', { name: 'Rename' })).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}{Enter}');
    expect(remove).toHaveBeenCalledOnce();
  });

  it('closes with Escape and returns focus to its button', async () => {
    const { toggle } = renderMenu();

    await userEvent.click(toggle);
    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
  });

  it('closes when clicking outside it', async () => {
    const { toggle } = renderMenu();

    await userEvent.click(toggle);
    await userEvent.click(document.body);

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
