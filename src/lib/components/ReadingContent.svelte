<script module>
  /** @typedef {string | [string, Record<string, string> | null, ContentNode[]?]} ContentNode */
</script>

<script>
  import { asset } from '$app/paths';
  import ContentLink from './ContentLink.svelte';

  /** @type {{ nodes: ContentNode[] }} */
  let { nodes } = $props();
  const voidTags = new Set(['br', 'hr']);
</script>

{#snippet renderNodes(items)}
  {#each items as item, index (typeof item === 'string' ? index : item)}
    {#if typeof item === 'string'}
      {item}
    {:else}
      {@const [tag, attributes, children] = item}
      {#if tag === 'a' && attributes?.href}
        <ContentLink href={attributes.href} target={attributes.target}>
          {#if children}{@render renderNodes(children)}{/if}
        </ContentLink>
      {:else if tag === 'img' && attributes?.src}
        <img src={asset(attributes.src)} alt={attributes.alt ?? ''} loading="lazy" decoding="async" />
      {:else if voidTags.has(tag)}
        <svelte:element this={tag} {...attributes} />
      {:else}
        <svelte:element this={tag} {...attributes}>
          {#if children}{@render renderNodes(children)}{/if}
        </svelte:element>
      {/if}
    {/if}
  {/each}
{/snippet}

{@render renderNodes(nodes)}
