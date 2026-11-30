<!--
  The "⋯" menu used for editing actions throughout the app (PLAN.md, section 5.1).
  Keyboard: Enter/Space opens it, arrow keys move between items, Escape closes it.
  The open menu is positioned against the window, so no scrolling container can cut it off; it
  follows its button when the page scrolls, and opens upward when there isn't room below.
-->
<script module lang="ts">
  export interface ActionMenuItem {
    label: string;
    onSelect: () => void;
    /** Shown in a warning colour, e.g. "Delete". */
    isDestructive?: boolean;
  }
</script>

<script lang="ts">
  import { tick } from 'svelte';

  let {
    label,
    items,
  }: {
    /** The accessible name of the menu button, e.g. "Actions for My song". */
    label: string;
    items: readonly ActionMenuItem[];
  } = $props();

  let isOpen = $state(false);
  let menuRoot: HTMLElement;
  let toggleButton: HTMLButtonElement;
  let menuList: HTMLUListElement | undefined = $state();

  /** Where the open menu sits in the window: below its button, or above it when there's no room. */
  let position: { top?: number; bottom?: number; right: number } = $state({ right: 0 });
  const GAP = 4;

  function placeMenu() {
    const button = toggleButton.getBoundingClientRect();
    const menuHeight = menuList?.offsetHeight ?? 0;
    const right = window.innerWidth - button.right;
    const fitsBelow = button.bottom + GAP + menuHeight <= window.innerHeight;
    const fitsAbove = button.top - GAP >= menuHeight;
    position =
      fitsBelow || !fitsAbove
        ? { top: button.bottom + GAP, right }
        : { bottom: window.innerHeight - button.top + GAP, right };
  }

  async function open() {
    isOpen = true;
    await tick();
    placeMenu();
    focusItem(0);
  }

  // While open, keep the menu next to its button when anything scrolls or the window resizes.
  $effect(() => {
    if (!isOpen) return;
    const follow = () => placeMenu();
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    return () => {
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
    };
  });

  function close({ returnFocus }: { returnFocus: boolean }) {
    isOpen = false;
    if (returnFocus) toggleButton.focus();
  }

  function select(item: ActionMenuItem) {
    close({ returnFocus: true });
    item.onSelect();
  }

  function menuItems(): HTMLButtonElement[] {
    return [...(menuList?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];
  }

  function focusItem(index: number) {
    const buttons = menuItems();
    buttons[(index + buttons.length) % buttons.length]?.focus();
  }

  function handleMenuKeydown(event: KeyboardEvent) {
    const currentIndex = menuItems().indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === 'ArrowDown') focusItem(currentIndex + 1);
    else if (event.key === 'ArrowUp') focusItem(currentIndex - 1);
    else if (event.key === 'Home') focusItem(0);
    else if (event.key === 'End') focusItem(-1);
    else if (event.key === 'Escape') close({ returnFocus: true });
    else return;
    event.preventDefault();
  }

  function handleWindowPointerDown(event: PointerEvent) {
    if (isOpen && !menuRoot.contains(event.target as Node)) close({ returnFocus: false });
  }
</script>

<svelte:window onpointerdown={handleWindowPointerDown} />

<div class="action-menu" bind:this={menuRoot}>
  <button
    bind:this={toggleButton}
    class="toggle"
    type="button"
    aria-label={label}
    aria-haspopup="menu"
    aria-expanded={isOpen}
    onclick={() => (isOpen ? close({ returnFocus: false }) : open())}
  >
    <span aria-hidden="true">⋯</span>
  </button>

  {#if isOpen}
    <ul
      class="menu"
      style:top={position.top === undefined ? undefined : `${position.top}px`}
      style:bottom={position.bottom === undefined ? undefined : `${position.bottom}px`}
      style:right={`${position.right}px`}
      role="menu"
      aria-label={label}
      bind:this={menuList}
      onkeydown={handleMenuKeydown}
    >
      {#each items as item (item.label)}
        <li role="none">
          <button
            type="button"
            role="menuitem"
            class:destructive={item.isDestructive}
            onclick={() => select(item)}
          >
            {item.label}
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .action-menu {
    position: relative;
    display: inline-block;
  }

  .toggle {
    display: grid;
    place-items: center;
    width: var(--touch-target-size);
    height: var(--touch-target-size);
    padding: 0;
    border: 0;
    border-radius: var(--radius-small);
    background: transparent;
    color: var(--color-text-muted);
    font-size: var(--font-size-title);
    line-height: 1;
    cursor: pointer;
  }

  .toggle:hover,
  .toggle[aria-expanded='true'] {
    background: var(--color-surface-muted);
    color: var(--color-text);
  }

  .menu {
    position: fixed;
    z-index: 10;
    min-width: 12rem;
    margin: 0;
    padding: var(--space-1);
    list-style: none;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-medium);
    background: var(--color-surface);
    box-shadow: 0 8px 24px rgb(0 0 0 / 0.15);
  }

  [role='menuitem'] {
    display: block;
    width: 100%;
    min-height: var(--touch-target-size);
    padding: 0 var(--space-3);
    border: 0;
    border-radius: var(--radius-small);
    background: transparent;
    color: var(--color-text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  [role='menuitem']:hover,
  [role='menuitem']:focus-visible {
    background: var(--color-surface-muted);
  }

  .destructive {
    color: var(--color-danger);
  }
</style>
