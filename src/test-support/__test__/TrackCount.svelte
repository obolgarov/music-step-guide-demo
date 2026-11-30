<!-- A tiny component used only to test that dependencies reach components through context. -->
<script lang="ts">
  import { useDependencies } from '@/app/dependencies';

  let { label }: { label: string } = $props();

  const { trackRepository } = useDependencies();
  const trackCount = trackRepository.listTracks().then((tracks) => tracks.length);
</script>

{#await trackCount then count}
  <p>{label}: {count}</p>
{/await}
