<script>
  import { resolve } from '$app/paths';

  let { href, children, target, ...attributes } = $props();
  const isSitePath = $derived(href.startsWith('/') && !href.startsWith('//'));
</script>

{#if href.startsWith('#')}
  <a {...attributes} href={`#${href.slice(1)}`} {target} rel={target === '_blank' ? 'noreferrer' : undefined}>{@render children?.()}</a>
{:else if isSitePath}
  <a {...attributes} href={resolve(href)} {target} rel={target === '_blank' ? 'noreferrer' : undefined}>{@render children?.()}</a>
{:else}
  <a {...attributes} {href} {target} rel="external noreferrer">{@render children?.()}</a>
{/if}
