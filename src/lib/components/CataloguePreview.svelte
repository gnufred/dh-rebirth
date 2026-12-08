<script>
  import { resolve } from '$app/paths';
  import ArtworkFrame from './ArtworkFrame.svelte';
  import ArtworkThumbnail from './ArtworkThumbnail.svelte';
  import Icon from './Icon.svelte';

  let {
    words, icon, placeholderArt, selectedType, typeCards, galleryItems, grouped, showcaseGroups,
    onChange, browseHref, entryLabel, loadMarker, emptyMessage,
  } = $props();
</script>

<div class="browse-preview">
  {#if typeCards}
    <section class="type-picker" aria-labelledby="browse-types-heading">
      <h2 id="browse-types-heading">{words.browseTypes}</h2>
      <div class="type-cards">
        {#each typeCards as { value, label, thumbnail } (value)}
          <button type="button" class="type-card" aria-pressed={selectedType === value} onclick={() => onChange({ kind: value })}>
            {#if value}
              <ArtworkThumbnail src={thumbnail ?? placeholderArt.thumbnail} />
            {:else}
              <span class="type-icon"><Icon name={icon} size={19} /></span>
            {/if}
            <span>{label}</span>
          </button>
        {/each}
      </div>
    </section>
  {/if}

  {#if galleryItems}
    <section class={['result-gallery', showcaseGroups && 'group-showcase']} id="category-gallery" aria-labelledby="gallery-heading">
      <h2 id="gallery-heading">{grouped && (showcaseGroups || selectedType === grouped.kind) ? grouped.label : words.gallery}</h2>
      {#if grouped && showcaseGroups}
        <div class="group-intro">
          <p>{grouped.intro}</p>
          <a href={resolve(browseHref({ kind: grouped.memberKind }))}>{grouped.browse}<Icon name="arrow" size={15} /></a>
        </div>
      {/if}
      {#if galleryItems.length}
        <ul class="gallery-grid">
          {#each galleryItems as item (item.id)}
            {@const isGroup = item.kind === grouped?.kind}
            {@const hasArtwork = Boolean(item.art?.src)}
            <li>
              <a class={['result-card', isGroup && 'group-card']}
                href={resolve(browseHref(showcaseGroups ? { entry: item.id, kind: item.kind } : { entry: item.id }))}>
                <ArtworkFrame art={hasArtwork ? item.art : placeholderArt} />
                <span class="card-caption">
                  {@render entryLabel(item, !isGroup)}
                </span>
                {#if (isGroup || !hasArtwork) && item.summary}
                  <span class="card-summary">{item.summary}</span>
                {/if}
              </a>
            </li>
          {/each}
        </ul>
        {#if loadMarker}
          <div class="load-marker" aria-hidden="true" {@attach loadMarker}></div>
        {/if}
      {:else}
        {@render emptyMessage()}
      {/if}
    </section>
  {/if}
</div>

<style>
  .browse-preview {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--section-space);
    min-width: 0;
  }

  .type-picker {
    padding: clamp(0.9rem, 2.1vw, 1.65rem);
    border: 1px solid var(--border);
    border-radius: 0.85rem;
    background: var(--surface);
  }

  .type-picker h2 {
    margin: 0 0 0.8rem;
    font: 400 1.8rem/1.1 var(--heading-font);
  }

  .type-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11.75rem), 1fr));
    gap: 0.55rem;
  }

  .type-card {
    --thumbnail-width: min(37%, 4.15rem);
    --thumbnail-height: auto;
    --thumbnail-slot-ratio: 2 / 3;

    display: flex;
    align-items: center;
    gap: 0.58rem;
    min-height: 3.35rem;
    padding: 0.4rem 0.5rem;
    border: 1px solid var(--border);
    border-radius: 0.48rem;
    background: var(--page);
    text-align: start;
    font-size: 0.88rem;
    font-weight: 650;
    overflow-wrap: anywhere;
  }

  .type-card:hover {
    border-color: var(--strong-border);
    background: var(--muted-surface);
  }

  .type-card[aria-pressed='true'] {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent-strong);
  }

  .type-icon {
    flex: 0 0 2.25rem;
    width: 2.25rem;
    height: 2.25rem;
    border-radius: 0.3rem;
    display: grid;
    place-items: center;
    color: var(--accent);
    background: var(--muted-surface);
  }

  @media (width > 880px) {
    .type-picker {
      padding: clamp(0.8rem, 1.45vw, 1.15rem);
    }

    .type-cards {
      display: flex;
      flex-wrap: wrap;
    }

    .type-card {
      --thumbnail-width: 1.65rem;
      --thumbnail-height: 1.65rem;

      min-height: 2.45rem;
      padding: 0.3rem 0.6rem;
    }

    .type-card .type-icon {
      flex: 0 0 1.65rem;
      width: 1.65rem;
      height: 1.65rem;
    }

    .type-card .type-icon :global(svg) {
      width: 1rem;
      height: 1rem;
    }
  }

  .result-gallery {
    scroll-margin-top: calc(var(--mast-height) + 1rem);
  }

  .result-gallery h2 {
    margin: 0 0 0.75rem;
    font: 400 clamp(1.65rem, 2.45vw, 2.25rem)/1.1 var(--heading-font);
  }

  .group-intro {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: .55rem 1rem;
    margin-bottom: .95rem;
  }

  .group-intro p {
    margin: 0;
    color: var(--muted);
    font-size: .9rem;
  }

  .group-intro a {
    display: inline-flex;
    gap: .45rem;
    align-items: center;
    color: var(--accent-strong);
    font-size: .85rem;
    font-weight: 720;
    text-underline-offset: .2em;
  }

  .gallery-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 10.75rem), 1fr));
    gap: 0.75rem;
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .gallery-grid li {
    min-width: 0;
  }

  .result-card {
    --artwork-radius: 0.6rem 0.6rem 0 0;

    display: flex;
    flex-direction: column;
    height: 100%;
    border: 1px solid var(--border);
    border-radius: 0.65rem;
    background: var(--surface);
    text-decoration: none;
  }

  .result-card:hover {
    border-color: var(--strong-border);
    background: var(--surface-raised);
  }

  .card-caption {
    display: flex;
    align-items: flex-start;
    padding: 0.6rem 0.7rem 0.75rem;
  }

  .group-card .card-caption {
    order: -1;
    align-items: center;
    min-height: 3.65rem;
  }

  .result-card.group-card {
    --artwork-radius: 0;
  }


  .card-summary {
    margin: 0 .7rem .75rem;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
    color: var(--muted);
    font-size: 0.8rem;
    line-height: 1.4;
  }

  .group-card .card-summary {
    display: block;
    margin-top: .55rem;
  }

  .load-marker {
    height: 1px;
    overflow-anchor: none;
  }

  @media (width <= 880px) {
    .browse-preview { grid-row: 1; }
    .type-picker { padding: .8rem; }
    .type-picker h2 { margin-bottom: .38rem; font-size: 1.5rem; }

    .type-cards {
      display: flex;
      overflow-x: auto;
      padding: .24rem .24rem .42rem;
      scrollbar-width: thin;
    }

    .type-card {
      --thumbnail-width: 1.65rem;
      --thumbnail-height: 1.65rem;

      min-height: 44px;
      flex: 0 0 auto;
    }
    .type-icon { width: 1.65rem; height: 1.65rem; flex-basis: 1.65rem; }

    .group-showcase .gallery-grid {
      grid-template-columns: none;
      grid-auto-flow: column;
      grid-auto-columns: min(82%, 16rem);
      overflow-x: auto;
      padding: .24rem .24rem .5rem;
      scrollbar-width: thin;
    }

    .group-showcase .group-card {
      --artwork-radius: .6rem 0 0 .6rem;

      display: grid;
      grid-template-columns: min(34%, 5rem) minmax(0, 1fr);
      grid-template-rows: auto 1fr;
    }
    .group-showcase .group-card > :global(.artwork-frame) { grid-row: 1 / 3; }

    .group-showcase .group-card .card-caption {
      grid-column: 2;
      order: 0;
      min-height: 0;
      padding: .55rem .65rem .28rem;
    }

    .group-showcase .group-card .card-summary {
      grid-column: 2;
      align-self: start;
      display: -webkit-box;
      margin: 0 .65rem .55rem;
      -webkit-line-clamp: 3;
      line-clamp: 3;
    }
  }
</style>
