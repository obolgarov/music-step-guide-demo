<!--
  An image that shows a quiet placeholder with `fallbackText` (e.g. the step's name) when the image
  can't be loaded, instead of the browser's broken-image icon. It fills its container.
-->
<script lang="ts">
  let {
    src,
    alt = '',
    fallbackText,
  }: { src: string; alt?: string; fallbackText: string } = $props();

  let failedSrc: string | undefined = $state();
  const hasFailed = $derived(failedSrc === src);
</script>

{#if hasFailed}
  <span class="fallback" role={alt ? 'img' : undefined} aria-label={alt || undefined}>
    {fallbackText}
  </span>
{:else}
  <img {src} {alt} loading="lazy" onerror={() => (failedSrc = src)} />
{/if}

<style>
  img,
  .fallback {
    width: 100%;
    height: 100%;
  }

  img {
    display: block;
    object-fit: cover;
  }

  .fallback {
    display: grid;
    place-items: center;
    padding: var(--space-1);
    background: var(--color-surface-muted);
    color: var(--color-text-muted);
    font-size: var(--font-size-small);
    text-align: center;
    overflow: hidden;
  }
</style>
