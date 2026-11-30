<script lang="ts">
  import NotFoundPage from './NotFoundPage.svelte';
  import { routes } from './routes';
  import { hashLocation } from './router/hashLocation.svelte';
  import { matchRoute } from './router/matchRoute';
  import AppShell from './shell/AppShell.svelte';

  const currentRoute = $derived(matchRoute(routes, hashLocation.path));
</script>

<AppShell currentPath={hashLocation.path}>
  {#if currentRoute}
    {@const Page = currentRoute.route.page}
    <Page {...currentRoute.params} />
  {:else}
    <NotFoundPage />
  {/if}
</AppShell>
