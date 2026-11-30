<!-- The frame around every page: app header with navigation, and the page content below. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { catalogPath, linkTo, playbackTestPath, trackListPath } from '@/shared/paths';

  let { currentPath, children }: { currentPath: string; children: Snippet } = $props();

  const navigationLinks = [
    { path: trackListPath, label: 'Tracks' },
    { path: catalogPath, label: 'Step catalog' },
    { path: playbackTestPath, label: 'Playback test' }, // temporary
  ];
</script>

<div class="app-layout">
  <header class="app-header">
    <a class="app-name" href={linkTo(trackListPath)}>Music Step Guide</a>
    <nav aria-label="Main">
      {#each navigationLinks as link (link.path)}
        <a
          href={linkTo(link.path)}
          aria-current={currentPath === link.path ? 'page' : undefined}
          class="navigation-link"
        >
          {link.label}
        </a>
      {/each}
    </nav>
  </header>

  <main class="page-content">
    {@render children()}
  </main>
</div>

<style>
  .app-layout {
    display: flex;
    flex-direction: column;
    min-height: 100%;
  }

  .app-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    padding: var(--space-2) var(--space-4);
    background: var(--color-surface);
    border-bottom: 1px solid var(--color-border);
  }

  .app-name {
    color: var(--color-text);
    font-weight: var(--font-weight-bold);
    text-decoration: none;
  }

  nav {
    display: flex;
    gap: var(--space-1);
  }

  .navigation-link {
    display: inline-flex;
    align-items: center;
    min-height: var(--touch-target-size);
    padding: 0 var(--space-3);
    border-radius: var(--radius-small);
    color: var(--color-text-muted);
    text-decoration: none;
  }

  .navigation-link[aria-current='page'] {
    color: var(--color-text);
    background: var(--color-surface-muted);
  }

  .page-content {
    flex: 1;
    width: 100%;
    max-width: var(--max-content-width);
    margin: 0 auto;
    padding: var(--space-4);
  }
</style>
