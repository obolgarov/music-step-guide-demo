<!-- A tiny component used only to test that dependencies reach components through context. -->
<script lang="ts">
  import { tracksDependencies } from '@/features/tracks';

  let { label }: { label: string } = $props();

  const { trackRepository } = tracksDependencies.use();
  const trackCount = trackRepository.listTracks().then((tracks) => tracks.length);
</script>

{#await trackCount then count}
  <p>{label}: {count}</p>
{/await}
