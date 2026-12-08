<script>
  import { resolve } from '$app/paths';
  import { goto } from '$app/navigation';
  import { MediaQuery } from 'svelte/reactivity';
  import { emptyBrowse, referenceCategories } from '#lib/catalogue.js';
  import { categoryArtwork } from '#lib/category-artwork.js';
  import { guideUrl } from '#lib/guide.js';
  import { readingArrowDirection } from '#lib/shortcuts.js';
  import { browseFacets, browseTypeCards, browseWords, filterKeys, indexBrowseEntries, matchBrowseEntries, summarizeBrowseResults } from '#lib/browse-results.js';
  import ArtworkThumbnail from './ArtworkThumbnail.svelte';
  import EntryDetail from './EntryDetail.svelte';
  import CatalogueFilters from './CatalogueFilters.svelte';
  import CataloguePreview from './CataloguePreview.svelte';
  import { domainLabel, kindLabel, roleLabel } from '#lib/entry-labels.js';
  import Icon from './Icon.svelte';

  /** @typedef {typeof emptyBrowse} BrowseState */
  /** @typedef {{tier?: string|number, role?: string, domain?: string, level?: number|string, cardType?: string, groupOrder?: number, category?: string, trait?: string}} Meta */
  /** @typedef {{id: string, category: string, kind: string, title: string, otherTitle?: string, summary?: string, aliases?: string[], meta?: Meta, art?: { src?: string, thumbnail?: string, width?: number, height?: number }}} Summary */
  /** @typedef {import('svelte').ComponentProps<typeof EntryDetail>['record']} Detail */

  /** @type {{category: {id: string, label: string, description?: string, icon?: string}, locale: string, items: Summary[], record: Detail | null, state: BrowseState, browseHref: (overrides: Partial<BrowseState>) => string, updateFilters: (overrides: Partial<BrowseState>) => void, loading?: boolean, error?: string}} */
  let { category, locale, items, record, state: filters, browseHref, updateFilters, loading = false, error = '' } = $props();
  const splitView = new MediaQuery('(width > 880px)');
  const pageSize = 60;
  const categoryGuides = {
    rules: { topic: 'playing', en: 'Play at the table', fr: 'Jouer à la table' },
    domains: { topic: 'domains', en: 'Read the domain guide', fr: 'Lire le guide des domaines' },
  };
  let shown = $derived(Math.min(pageSize, items.length));
  /** @type {HTMLUListElement | undefined} */
  let resultsList;

  const categoryGuide = $derived(categoryGuides[category.id]);
  const placeholderArt = $derived(categoryArtwork(category.id));
  const words = $derived(browseWords(locale));
  const grouped = $derived(category.id === 'bestiary' ? words.bestiary : category.id === 'environments' ? words.environments : null);
  const counts = $derived(new Intl.NumberFormat(locale));

  const facets = $derived(browseFacets(items, filters, locale, words, grouped, category.id));
  const types = $derived(facets.find(({ key }) => key === 'kind')?.choices ?? []);
  const showTypeCards = $derived(!filters.entry && !error && types.length > 1 && referenceCategories.some(({ id }) => id === category.id));
  const typeCards = $derived(browseTypeCards(types, items, words.allTypes));
  const searchRows = $derived(indexBrowseEntries(items));
  const filtersActive = $derived(Boolean(filters.query || filterKeys.some((key) => filters[key])));
  const showcaseGroups = $derived(grouped && !filtersActive && !filters.entry && !error);
  const matches = $derived(matchBrowseEntries(searchRows, filters));
  const selectedPosition = $derived(matches.findIndex((item) => item.id === filters.entry) + 1);
  const visible = $derived(matches.slice(0, Math.max(shown, selectedPosition)));
  const galleryItems = $derived(showcaseGroups
    ? matches.filter((item) => item.kind === grouped?.kind).sort((a, b) => (a.meta?.groupOrder ?? 0) - (b.meta?.groupOrder ?? 0))
    : visible);
  const countText = $derived(summarizeBrowseResults(matches, grouped, counts.format, words.entries));

  /** @param {HTMLUListElement} list */
  function keepSelectionVisible(list) {
    resultsList = list;
    const active = filters.entry;
    const frame = active ? requestAnimationFrame(() => {
      const selected = list.querySelector('[aria-current="page"]');
      if (!selected) return;
      const panel = list.getBoundingClientRect();
      const row = selected.getBoundingClientRect();
      if (row.top < panel.top) list.scrollTop += row.top - panel.top;
      else if (row.bottom > panel.bottom) list.scrollTop += row.bottom - panel.bottom;
    }) : undefined;
    return () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      resultsList = undefined;
    };
  }

  /** @param {Partial<BrowseState>} changes */
  function setFilters(changes) {
    shown = pageSize;
    if (resultsList) resultsList.scrollTop = 0;
    const gallery = document.getElementById('category-gallery');
    if (gallery && gallery.getBoundingClientRect().top < 0) gallery.scrollIntoView();
    updateFilters(changes);
  }

  function clearFilters() {
    setFilters({ ...emptyBrowse, entry: filters.entry });
  }

  function loadMore() {
    if (visible.length < matches.length) shown = visible.length + pageSize;
  }

  /** @param {KeyboardEvent} event */
  function navigateResults(event) {
    const direction = readingArrowDirection(event);
    if (!selectedPosition || !direction) return;
    const next = matches[selectedPosition - 1 + direction];
    if (!next) return;
    event.preventDefault();
    void goto(resolve(browseHref({ entry: next.id })), { reset: false });
  }

  /** @param {Summary[]} batch @param {boolean} useViewport */
  function observeMore(batch, useViewport = false) {
    /** @param {HTMLLIElement} marker */
    return (marker) => {
      const observer = new IntersectionObserver(([entry]) => {
        // Ignore notifications queued before the displayed batch changed.
        if (entry.isIntersecting && visible === batch) loadMore();
      }, { root: useViewport ? null : marker.parentElement, rootMargin: '0px 0px 200px 0px' });
      observer.observe(marker);
      return () => observer.disconnect();
    };
  }
</script>

<svelte:window onkeydown={navigateResults} />

{#snippet emptyGalleryMessage()}
  <p class="reader-message">{words.noMatches}</p>
{/snippet}

{#snippet entryLabel(item, showDetails = true)}
  <span class="result-copy">
    <strong>{item.title}</strong>
    {#if showDetails}
      <small>
        {#if item.meta?.tier}<span>{words.tier} {item.meta.tier}</span>{/if}
        {#if item.meta?.role}
          <span>{roleLabel(item.meta.role, locale)}</span>
        {:else if item.meta?.domain}
          <span>{domainLabel(item.meta.domain, locale)}</span>
        {:else}
          <span>{kindLabel(item.kind, locale)}</span>
        {/if}
        {#if item.meta?.level}<span>{words.level} {item.meta.level}</span>{/if}
      </small>
    {/if}
  </span>
{/snippet}

<header class="category-heading">
  <div class="category-copy">
    <h1>{category.label}</h1>
    {#if category.description}<p>{category.description}</p>{/if}
  </div>
  {#if categoryGuide}
    <a class="guide-action" href={resolve(guideUrl(locale, categoryGuide.topic))}>
      <Icon name="book" size={17} />{locale === 'fr' ? categoryGuide.fr : categoryGuide.en}<Icon name="arrow" size={15} />
    </a>
  {/if}
</header>

<div class={['browse', (record || filters.entry) && 'has-selection']}>
  <section class="results" id="category-results" aria-label={words.filter}>
    <CatalogueFilters {filters} {facets} {words} {countText} {filtersActive}
      placeholder={grouped?.example ?? words.example} onChange={setFilters} onClear={clearFilters} />

    {#if visible.length}
      <ul class="result-list" aria-keyshortcuts={selectedPosition ? 'ArrowLeft ArrowRight' : undefined} {@attach keepSelectionVisible}>
        {#each visible as item, index (item.id)}
          {@const active = filters.entry === item.id}
          <li>
            <a class={['result', active && 'active', category.id === 'bestiary' && 'creature']} href={resolve(browseHref({ entry: item.id }))}
              aria-current={active ? 'page' : undefined}
              data-sveltekit-reset={splitView.current && filters.entry ? 'false' : undefined}
              onfocus={index === visible.length - 1 ? loadMore : undefined}>
              <ArtworkThumbnail src={item.art?.thumbnail ?? item.art?.src ?? placeholderArt.thumbnail} />
              {@render entryLabel(item)}
              <span class="result-arrow" aria-hidden="true">›</span>
            </a>
          </li>
        {/each}
        {#if visible.length < matches.length}
          <li class="load-marker" aria-hidden="true" {@attach observeMore(visible)}></li>
        {/if}
      </ul>
    {:else}
      <p class="list-empty">{loading && !items.length ? words.loadingIndex : words.noMatches}</p>
    {/if}
  </section>

  {#if filters.entry || error}
    <section class="detail" aria-busy={loading}>
      {#if splitView.current && filters.entry}
        <a class="back-to-cards" href={resolve(browseHref({ entry: '' }))}>← {words.backToCards}</a>
      {/if}
      {#if record}
        <a class="jump-to-results" href="#category-results">↑ {words.back}</a>
        <EntryDetail {record} {locale} />
      {:else if error}
        <p class="reader-message" role="status">{error}</p>
      {:else if loading && filters.entry}
        <p class="reader-message" role="status">{words.loading}</p>
      {:else if filters.entry}
        <p class="reader-message">{words.missing}</p>
      {/if}
    </section>
  {:else if showTypeCards || splitView.current || showcaseGroups}
    <CataloguePreview {words} {placeholderArt} icon={category.icon} selectedType={filters.kind} onChange={setFilters}
      typeCards={showTypeCards ? typeCards : null} galleryItems={(splitView.current || showcaseGroups) && !loading ? galleryItems : null}
      {grouped} {showcaseGroups} {browseHref} {entryLabel} loadMarker={!showcaseGroups && visible.length < matches.length ? observeMore(visible, true) : null}
      emptyMessage={emptyGalleryMessage} />
  {/if}
</div>

<style>
  .category-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .55rem 1rem; margin: 0 0 var(--section-space); }
  .category-copy { min-width: 0; }
  .category-heading h1 { margin: 0; color: var(--text, #29231d); font-family: var(--heading-font, Georgia, serif); font-weight: 600; font-size: var(--page-title-size); line-height: 1.02; letter-spacing: -0.035em; }
  .category-heading p { max-width: 62ch; margin: 0.4rem 0 0; color: var(--muted, #6c5a50); line-height: 1.54; font-size: 0.97rem; }
  .guide-action { display: inline-flex; align-items: center; gap: .55rem; padding: .5rem .75rem; border: 1px solid var(--border); border-radius: 7px; color: var(--accent-strong); background: var(--accent-soft); font-size: .86rem; font-weight: 720; text-decoration: none; }
  .guide-action:hover { border-color: var(--strong-border); }
  .browse { display: grid; grid-template-columns: minmax(14rem, 20.25rem) minmax(0, 1fr); align-items: start; gap: clamp(0.9rem, 2vw, 1.7rem); }
  .results { position: sticky; top: calc(var(--topbar-height, 4rem) + 1rem); display: flex; flex-direction: column; min-width: 0; max-height: calc(100dvh - var(--topbar-height, 4rem) - 2rem); overflow: hidden; scroll-margin-top: calc(var(--topbar-height, 4rem) + 0.8rem); border: 1px solid var(--border, #ded3c6); border-radius: 0.85rem; background: var(--surface, #fffaf3); }

  .result-list { overflow: auto; overscroll-behavior: contain; scrollbar-color: var(--border, #ded3c6) transparent; list-style: none; padding: 0.35rem 0.38rem; margin: 0; }
  .result-list li + li { margin-top: 0.12rem; }
  .result { display: flex; min-height: 3.04rem; align-items: center; gap: 0.63rem; padding: 0.38rem 0.52rem; border: 1px solid transparent; border-radius: 0.39rem; color: var(--text, #29231d); text-decoration: none; }
  .result:hover { background: var(--muted-surface, #f7eee2); }
  .result:focus-visible { outline-offset: -2px; }
  .result.active { border-color: var(--border, #ded3c6); background: var(--accent-soft, #f1e0cf); box-shadow: inset 2px 0 var(--accent, #88462f); }
  .result-copy { flex: 1; min-width: 0; display: grid; gap: 0.12rem; }
  .result-copy strong { font-size: 0.9rem; line-height: 1.24; font-weight: 650; overflow-wrap: anywhere; }
  .result-copy small { display: flex; flex-wrap: wrap; gap: 0.12rem 0.35rem; color: var(--muted, #6c5a50); font-size: 0.72rem; line-height: 1.25; }
  .result-copy small span + span::before { content: '·'; margin-right: 0.35rem; color: var(--muted, #6c5a50); }
  .result-arrow { flex: 0 0 auto; color: var(--muted, #6c5a50); font-size: 1.1rem; }
  .result.active .result-arrow { color: var(--accent, #88462f); }
  .load-marker { height: 1px; overflow-anchor: none; }
  .list-empty { margin: 0; padding: 0.85rem; color: var(--muted, #6c5a50); font-size: 0.86rem; }
  .detail { min-width: 0; }
  .reader-message { margin: 0; padding: var(--panel-inset); border: 1px solid var(--border, #ded3c6); border-radius: 0.85rem; color: var(--muted, #6c5a50); background: var(--surface, #fffaf3); }
  .back-to-cards, .jump-to-results { margin: 0 0 0.55rem; color: var(--accent, #88462f); font-size: 0.84rem; text-underline-offset: 0.2em; }
  .back-to-cards { display: inline-flex; }
  .jump-to-results { display: none; }

  @media (width <= 1200px) {
    .browse { grid-template-columns: minmax(12rem, 16.25rem) minmax(0, 1fr); }
  }

  @media (width <= 880px) {
    .browse { grid-template-columns: minmax(0, 1fr); }
    .results { position: static; max-height: none; }
    .result-list { max-height: min(57dvh, 30rem); }
    .has-selection .detail { grid-row: 1; }
    .jump-to-results { display: inline-flex; }
  }

</style>
