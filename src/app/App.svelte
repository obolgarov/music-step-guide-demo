<script lang="ts">
  import { setContext, untrack } from 'svelte';
  import { featureContexts, type AppDependencies } from './createDependencies';
  import AppLayout from './layout/AppLayout.svelte';
  import NotFoundPage from './NotFoundPage.svelte';
  import { routes } from './routes';
  import { hashLocation } from './router/hashLocation.svelte';
  import { matchRoute } from './router/matchRoute';

  let { dependencies }: { dependencies: AppDependencies } = $props();

  // The dependencies are created once at startup and never replaced, so reading the initial
  // value (untracked) is intended.
  for (const [key, value] of featureContexts(untrack(() => dependencies))) {
    setContext(key, value);
  }

  const currentRoute = $derived(matchRoute(routes, hashLocation.path));
</script>

<AppLayout currentPath={hashLocation.path}>
  {#if currentRoute}
    {@const Page = currentRoute.route.view}
    <!-- A new path always gets a fresh page, even when the same view shows it (track → track). -->
    {#key hashLocation.path}
      <Page {...currentRoute.params} />
    {/key}
  {:else}
    <NotFoundPage />
  {/if}
</AppLayout>
