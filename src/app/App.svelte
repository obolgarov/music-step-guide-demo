<script lang="ts">
  import { untrack } from 'svelte';
  import { provideDependencies, type AppDependencies } from './dependencies';
  import NotFoundPage from './NotFoundPage.svelte';
  import { routes } from './routes';
  import { hashLocation } from './router/hashLocation.svelte';
  import { matchRoute } from './router/matchRoute';
  import AppLayout from './layout/AppLayout.svelte';

  let { dependencies }: { dependencies: AppDependencies } = $props();

  // The dependencies are created once at startup and never replaced, so reading the initial
  // value (untracked) is intended.
  provideDependencies(untrack(() => dependencies));

  const currentRoute = $derived(matchRoute(routes, hashLocation.path));
</script>

<AppLayout currentPath={hashLocation.path}>
  {#if currentRoute}
    {@const Page = currentRoute.route.page}
    <Page {...currentRoute.params} />
  {:else}
    <NotFoundPage />
  {/if}
</AppLayout>
