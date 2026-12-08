<script>
  import { asset, resolve } from '$app/paths';
  import { browseUrl, requestCatalogueData } from '#lib/catalogue.js';
  import { libraryCollectionEntries } from '#lib/library.js';
  import Icon from './Icon.svelte';

  /** @type {{ locale: string, collection: { category: string, kinds: string[], weaponSlot?: string, include?: string[], exclude?: string[] }, open: boolean }} */
  let { locale, collection, open } = $props();
  const url = $derived(asset(`/data/${locale}-${collection.category}.json`));
  let result = $state.raw({ url: '', records: null });
  const pending = $derived(result.url !== url);
  const records = $derived(pending || !result.records ? [] : libraryCollectionEntries(result.records, collection));
  const labels = $derived(locale === 'fr' ? {
    title: 'Fiches du catalogue', loading: 'Chargement des fiches…', unavailable: 'Aucune fiche disponible.',
  } : {
    title: 'Catalogue entries', loading: 'Loading entries…', unavailable: 'No entries available.',
  });

  $effect(() => {
    const requestUrl = url;
    return requestCatalogueData(requestUrl, (records) => { result = { url: requestUrl, records }; });
  });
</script>

<details class="library-collection" {open}>
  <summary>{labels.title}{#if records.length} <span>({records.length})</span>{/if}</summary>
  {#if records.length}
    <ul>
      {#each records as entry (entry.id)}
        <li>
          <a href={resolve(browseUrl(locale, collection.category, { entry: entry.id }))}>
            <span>{entry.title}</span><Icon name="arrow" size={14} />
          </a>
        </li>
      {/each}
    </ul>
  {:else}
    <p role="status">{pending ? labels.loading : labels.unavailable}</p>
  {/if}
</details>

<style>
  .library-collection {
    margin-block-start: .9rem;
    padding: .8rem 1rem;
    border: 1px solid var(--border);
    border-radius: .55rem;
    background: var(--surface);
  }
  summary { cursor: pointer; font-weight: 700; }
  summary span, p { color: var(--muted); font-weight: 400; }

  ul {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    column-gap: 1.4rem;
    list-style: none;
    max-block-size: 24rem;
    overflow: auto;
    padding: 0 .45rem 0 0;
    margin: .55rem 0 0;
  }
  li { min-width: 0; border-bottom: 1px solid var(--border); }

  a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: .55rem;
    padding: .48rem .25rem;
    text-decoration: none;
  }
  a:hover { color: var(--accent-strong); }
  a :global(svg) { flex-shrink: 0; color: var(--accent); }
</style>
