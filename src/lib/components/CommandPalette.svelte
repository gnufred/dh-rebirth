<script>
  import { asset, resolve } from '$app/paths';
  import { onMount, tick } from 'svelte';
  import { goto } from '$app/navigation';
  import { normalizeText } from '#lib/catalogue.js';
  import { searchDestination, searchResultLabel } from '#lib/search-destinations.js';
  import { rankedResultIds, titleMatches } from '#lib/search-titles.js';
  import Icon from './Icon.svelte';

  let { locale } = $props();
  let dialog = $state();
  let input = $state();
  let query = $state('');
  let selected = $state(0);
  let labels = $state.raw([]);
  let ranked = $state.raw([]);
  let waiting = $state(false);
  let unavailable = $state(false);
  let worker;
  let labelsPromise;
  let trigger;
  let nextRequest = 0;
  let changeTimer;
  const french = $derived(locale === 'fr');
  const copy = $derived(french ? {
    title: 'Rechercher dans le guide', placeholder: 'Règle, carte, adversaire…', noResults: 'Aucun résultat.',
    start: 'Recherchez un nom, une règle ou un mot-clé.', close: 'Fermer la recherche', choose: 'Ouvrir',
    keyboard: 'Naviguer', loading: 'Recherche…', offline: 'Résultats limités aux titres',
  } : {
    title: 'Search the reference', placeholder: 'Rule, card, adversary…', noResults: 'No matches.',
    start: 'Search for a name, rule, or keyword.', close: 'Close search', choose: 'Open',
    keyboard: 'Navigate', loading: 'Searching…', offline: 'Showing title matches',
  });
  const rowsById = $derived(new Map(labels.map((row) => [row.id, row])));
  const results = $derived(ranked.map((id) => rowsById.get(id)).filter(Boolean));

  onMount(() => {
    const timer = setTimeout(() => { void warm(); }, 650);
    return () => { clearTimeout(timer); clearTimeout(changeTimer); worker?.terminate(); };
  });

  function warm() {
    if (!worker && !unavailable) {
      try {
        worker = new Worker(new URL('../search.worker.js', import.meta.url), { type: 'module' });
        worker.onmessage = ({ data }) => {
          if (data.number !== nextRequest) return;
          waiting = false;
          if (data.failed) unavailable = true;
          else {
            ranked = data.ids;
            selected = Math.min(selected, Math.max(0, ranked.length - 1));
          }
        };
        worker.onerror = () => { unavailable = true; waiting = false; };
        worker.postMessage({ type: 'warm', url: asset('/data/search-index.json') });
      } catch { unavailable = true; }
    }
    labelsPromise ??= fetch(asset('/data/search-labels.json')).then((response) => {
      if (!response.ok) throw new Error('Search labels unavailable');
      return response.json();
    }).then((data) => { labels = data; }).catch(() => { unavailable = true; });
    return labelsPromise;
  }

  export async function open() {
    if (!dialog.open) {
      trigger = document.activeElement;
      dialog.showModal();
    }
    await tick();
    input?.focus();
    input?.select();
    await warm();
    if (query && ranked.length === 0) setQuery(query);
  }

  function setQuery(value) {
    query = value;
    selected = 0;
    clearTimeout(changeTimer);
    const sequence = ++nextRequest;
    const folded = normalizeText(value);
    if (!folded) { ranked = []; waiting = false; return; }
    ranked = rankedResultIds(titleMatches(labels, folded));
    waiting = Boolean(worker) && !unavailable;
    if (waiting) changeTimer = setTimeout(() => worker.postMessage({ type: 'search', query: value, number: sequence }), 8);
  }

  async function choose(row) {
    if (!row) return;
    trigger = undefined;
    dialog.close();
    await goto(resolve(searchDestination(row, locale)));
    const target = row.category === 'guide' && row.anchor ? document.getElementById(row.anchor) : null;
    if (target instanceof HTMLDetailsElement) target.open = true;
    const focus = target instanceof HTMLDetailsElement ? target.querySelector('summary') : target ?? document.getElementById('reading');
    if (focus && focus.tabIndex < 0 && !focus.hasAttribute('tabindex')) focus.tabIndex = -1;
    focus?.focus({ preventScroll: true });
  }

  function onKey(event) {
    if (event.key === 'Enter' && results[selected]) {
      event.preventDefault();
      void choose(results[selected]);
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key) || !results.length) return;
    event.preventDefault();
    const change = event.key === 'ArrowDown' ? 1 : -1;
    selected = (selected + change + results.length) % results.length;
    document.getElementById(`search-option-${selected}`)?.scrollIntoView({ block: 'nearest' });
  }
</script>

<dialog bind:this={dialog} aria-label={copy.title} onclose={() => trigger?.focus()}>
  <div class="query-field">
    <Icon name="search" size={21} />
    <input type="text" bind:this={input} value={query} oninput={(event) => setQuery(event.currentTarget.value)} onkeydown={onKey}
      autocomplete="off" role="combobox" aria-label={copy.title} aria-controls="quick-search-results" aria-expanded="true"
      aria-autocomplete="list" aria-activedescendant={results.length ? `search-option-${selected}` : undefined} placeholder={copy.placeholder} />
    <button class="label-button" aria-label={copy.close} title={copy.close} type="button" onclick={() => dialog.close()}><Icon name="x" size={16} /></button>
  </div>
  <ul id="quick-search-results" role="listbox" aria-label={copy.title}>
    {#each results as row, index (row.id)}
      {@const result = searchResultLabel(row, locale)}
      <li id={`search-option-${index}`} role="option" aria-selected={selected === index}>
        <a href={resolve(searchDestination(row, locale))} tabindex="-1" data-selected={selected === index}
          onclick={(event) => { event.preventDefault(); void choose(row); }}>
          <span class="match-icon"><Icon name={result.icon} size={19} /></span>
          <span class="match-copy"><strong>{result.title}</strong><small>{result.description}</small></span>
          {#if selected === index}<Icon name="arrow" size={17} />{/if}
        </a>
      </li>
    {/each}
  </ul>
  {#if !results.length}<p class="search-state" aria-live="polite">{!query.trim() ? copy.start : waiting ? copy.loading : copy.noResults}</p>{/if}
  <div class="search-footer"><span><kbd class="keyboard">↑ ↓</kbd>{copy.keyboard}</span><span><kbd class="keyboard">↵</kbd>{copy.choose}</span>{#if unavailable}<span>{copy.offline}</span>{/if}</div>
</dialog>

<style>
  dialog { margin: min(16vh, 7.5rem) auto auto; padding: 0; width: min(94vw, 660px); max-height: min(78dvh, 780px); border: 1px solid var(--strong-border); border-radius: 12px; color: var(--text); background: var(--surface); box-shadow: 0 25px 100px #0006; }
  dialog::backdrop { background: #19180ec0; backdrop-filter: blur(2px); }
  .query-field { display: flex; gap: .75rem; align-items: center; padding: 1rem; border-bottom: 1px solid var(--border); color: var(--accent); }
  input { flex: 1; min-width: 0; border: 0; background: transparent; padding: .3rem; font-size: 1.15rem; color: var(--text); outline: none; }
  input::placeholder { color: var(--muted); }
  .label-button { display: grid; place-items: center; }
  ul { max-height: min(56dvh, 550px); overflow: auto; margin: 0; padding: 4px .48rem; list-style: none; }
  li a { display: flex; align-items: center; gap: .7rem; border-radius: 7px; padding: .52rem .6rem; text-decoration: none; }
  li a:hover, li a[data-selected="true"] { background: var(--accent-soft); }
  .match-icon { display: grid; place-items: center; width: 2.4rem; height: 2.4rem; border-radius: 7px; color: var(--accent); background: var(--muted-surface); }
  .match-copy { flex: 1; min-width: 0; display: grid; gap: .1rem; }
  .match-copy strong { font-size: .99rem; font-weight: 730; }
  small, .search-state, .search-footer { color: var(--muted); }
  small { font-size: .75rem; }
  .search-state { margin: .55rem 1rem 1rem; }
  .search-footer { display: flex; flex-wrap: wrap; gap: .75rem; padding: .58rem .95rem; border-top: 1px solid var(--border); font-size: .72rem; }
  .search-footer span { display: flex; align-items: center; gap: .32rem; }
</style>
