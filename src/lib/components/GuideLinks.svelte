<script>
  import ArtworkFrame from './ArtworkFrame.svelte';
  import ContentLink from './ContentLink.svelte';
  import Icon from './Icon.svelte';

  let { links, format = 'tile' } = $props();
  const gallery = $derived(format === 'tile' && links.some((link) => link.art?.src));
</script>

<ul class={['guide-links', format, gallery && 'gallery']}>
  {#each links as link (`${link.href}:${link.title}`)}
    {@const external = link.href.startsWith('https://') || link.href.startsWith('http://')}
    {@const illustrated = gallery && Boolean(link.art?.src)}
    <li>
      <ContentLink href={link.href} class={illustrated ? 'illustrated' : undefined} target={external ? '_blank' : undefined}>
        {#if illustrated}<ArtworkFrame art={link.art} />{/if}
        <span class="link-text">
          <strong>{link.title}</strong>
          {#if link.tag}<span class="link-tag">{link.tag}</span>{/if}
          {#if !illustrated && link.description}<span class="link-description">{link.description}</span>{/if}
        </span>
        <span class="link-arrow"><Icon name={external ? 'diagonal' : 'arrow'} size={16} /></span>
      </ContentLink>
    </li>
  {/each}
</ul>

<style>
  .guide-links { display: grid; gap: .52rem; margin: 0; padding: 0; list-style: none; }
  .guide-links.tile { grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); }

  .guide-links.gallery {
    grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--guide-tile-width, 14.8rem)), 1fr));
    gap: .84rem;
  }
  .guide-links li { min-width: 0; }

  .guide-links :global(a) {
    display: flex;
    align-items: center;
    gap: .72rem;
    height: 100%;
    padding: .7rem .82rem;
    border: 1px solid var(--border);
    border-radius: 7px;
    background: var(--surface);
    text-decoration: none;
  }

  .guide-links :global(a:hover) { border-color: var(--strong-border); background: var(--surface-raised); }
  .guide-links.reference { grid-template-columns: 1fr; gap: .17rem; margin-top: .75rem; }
  .guide-links.reference :global(a) { padding: .33rem 0; min-height: 1.85rem; border: 0; background: transparent; color: var(--accent-strong); }
  .link-text { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
  .link-text strong { font-weight: 740; }
  .guide-links.reference :global(a:hover strong) { text-decoration: underline; text-underline-offset: .19em; }
  .link-description { display: block; margin-top: .18rem; color: var(--muted); font-size: .89rem; line-height: 1.4; }
  .link-tag { display: inline-block; margin-inline-start: .36rem; padding: .12rem .32rem; border-radius: 4px; background: var(--accent-soft); color: var(--accent-strong); font-size: .68rem; font-weight: 730; }
  .link-arrow { flex-shrink: 0; display: grid; place-items: center; color: var(--accent); }

  .guide-links :global(a.illustrated) {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: auto 1fr;
    gap: 0 .3rem;
    padding: 0;
  }
  .guide-links :global(.illustrated > .artwork-frame) { --artwork-radius: 6px 6px 0 0; grid-column: 1 / -1; }
  :global(.illustrated) .link-text { padding: .65rem 0 .65rem .75rem; }
  :global(.illustrated) .link-arrow { padding-inline-end: .75rem; }

  @media (width <= 580px) {
    .guide-links.tile { grid-template-columns: minmax(0, 1fr); }
    .guide-links.gallery { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .6rem; }
  }
</style>
