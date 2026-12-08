<script>
  import { browser } from '$app/environment';
  import { goto } from '$app/navigation';
  import { asset, resolve } from '$app/paths';
  import { page } from '$app/state';
  import { activeBrowseUrl, browseUrl, categoryInfo, emptyBrowse, readBrowse, requestCatalogueData } from '#lib/catalogue.js';
  import CategoryBrowser from '#lib/components/CategoryBrowser.svelte';

  let { data } = $props();
  const locale = $derived(data.locale);
  const category = $derived(categoryInfo(data.categoryId, locale));
  const browse = $derived(browser ? activeBrowseUrl(page) : null);
  const state = $derived(browse ? readBrowse(browse.searchParams, category.id) : emptyBrowse);
  let rows = $state.raw({ key: '', items: [], error: false });
  let detail = $state.raw({ key: '', record: null, error: false });
  const listKey = $derived(`${locale}-${category.id}`);
  const selectedId = $derived(state.entry);
  const detailKey = $derived(`${locale}/${selectedId}`);
  const items = $derived(rows.key === listKey ? rows.items : []);
  const loaded = $derived(detail.key.startsWith(`${locale}/`) && detail.record?.category === category.id ? detail.record : null);
  const current = $derived(detail.key === detailKey ? loaded : null);
  const error = $derived((rows.key === listKey && rows.error) || (detail.key === detailKey && detail.error));
  const loading = $derived(selectedId ? !current && !error : rows.key !== listKey);
  // Keep the detail pane at its current height while fetching another entry in the same catalogue.
  const displayed = $derived(current ?? (selectedId && loading && !browse?.hash ? loaded : null));
  const localizedError = $derived(error ? (locale === 'fr' ? 'Cette entrée est indisponible.' : 'This entry is unavailable.') : '');

  $effect(() => {
    const key = listKey;
    return requestCatalogueData(asset(`/data/${key}.json`), (items) => {
      rows = { key, items: items ?? [], error: !items };
    });
  });

  $effect(() => {
    const key = detailKey;
    const entryId = selectedId;
    if (!entryId) return;
    if (!/^[a-z0-9][a-z0-9_-]+$/u.test(entryId)) {
      detail = { key, record: null, error: true };
      return;
    }
    return requestCatalogueData(asset(`/data/entry/${key}.json`), (record) => {
      detail = { key, record, error: !record };
    });
  });

  function browseHref(changes) {
    return browseUrl(locale, category.id, { ...state, ...changes });
  }

  function updateFilters(changes) {
    // Keep the catalogue data in place while updating the filter URL.
    const next = resolve(browseHref(changes) + (browse?.hash ?? ''));
    void goto(next, { shallow: true, replace: true, reset: false });
  }
</script>

<svelte:head><title>{current ? `${current.title} · ` : ''}{category.label} · DH Rebirth</title></svelte:head>
<CategoryBrowser {category} {locale} {items} record={displayed} {state} {browseHref} {updateFilters} {loading} error={localizedError} />
