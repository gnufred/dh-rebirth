<script>
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { canonicalUrl } from '#lib/canonical-url.js';
  import '../app.css';
  let { children } = $props();
</script>

<svelte:head>
  {#if page.status === 200}
    <link rel="canonical" href={canonicalUrl(page.url.pathname, resolve('/'))} />
  {/if}
</svelte:head>

{@render children()}
