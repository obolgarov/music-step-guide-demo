<!--
  The "⋯" menu used for editing actions throughout the app (PLAN.md, section 5.1).
  Keyboard: Enter/Space opens it, arrow keys move between items, Escape closes it.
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
  /** Opens above its button when there isn't room below it (e.g. near the bottom of the window). */
  let opensUpward = $state(false);
  let menuRoot: HTMLElement;
  let toggleButton: HTMLButtonElement;
  let menuList: HTMLUListElement | undefined = $state();

  async function open() {
    opensUpward = false;
    isOpen = true;
    await tick();
    const menuBottom = menuList?.getBoundingClientRect().bottom ?? 0;
    const spaceAbove = toggleButton.getBoundingClientRect().top;
    const menuHeight = menuList?.offsetHeight ?? 0;
    opensUpward = menuBottom > window.innerHeight && spaceAbove > menuHeight;
    focusItem(0);
  }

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
      class:upward={opensUpward}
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
    position: absolute;
    top: 100%;
    right: 0;
    z-index: 10;
    min-width: 12rem;
    margin: var(--space-1) 0 0;
    padding: var(--space-1);
    list-style: none;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-medium);
    background: var(--color-surface);
    box-shadow: 0 8px 24px rgb(0 0 0 / 0.15);
  }

  .menu.upward {
    top: auto;
    bottom: 100%;
    margin: 0 0 var(--space-1);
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
