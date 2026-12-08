<script>
  import { asset } from '$app/paths';
  import { onDestroy, tick } from 'svelte';
  import { createCardDragScroll } from '#lib/card-drag-scroll.js';
  import { cardPickerText } from '#lib/card-picker-text.js';
  import { normalizeText, requestCatalogueData } from '#lib/catalogue.js';
  import ArtworkThumbnail from '#lib/components/ArtworkThumbnail.svelte';
  import ChoiceCard from '#lib/components/ChoiceCard.svelte';
  import EntryDetail from '#lib/components/EntryDetail.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import { domainLabel, kindLabel, roleLabel, traitLabel } from '#lib/entry-labels.js';

  let { locale } = $props();
  const words = $derived(cardPickerText(locale));
  const heading = $props.id();
  const dragType = 'application/x-rebirth-build-card';
  let dialog = $state();
  let search = $state();
  let results = $state();
  let previewButton = $state();
  let picker = $state.raw(null);
  let preview = $state.raw(null);
  let detail = $state.raw(undefined);
  let query = $state('');
  let tier = $state('');
  let role = $state('');
  let dragging = $state('');
  let onTarget = $state(false);
  let cancelPreview;
  const dragScroll = createCardDragScroll(() => results);
  const filter = $derived(normalizeText(query));
  const tiers = $derived(picker?.facets ? [...new Set(picker.options.map((card) => card.meta.tier))].sort() : []);
  const roles = $derived(picker?.facets ? [...new Set(picker.options.map((card) => card.meta.role))].sort() : []);
  const matches = $derived(picker?.options.filter((card) =>
    (!tier || String(card.meta.tier) === tier) && (!role || card.meta.role === role)
    && normalizeText([card.title, card.otherTitle, card.meta.domain, context(card), ...(card.aliases ?? [])].join(' ')).includes(filter)) ?? []);
  const selected = $derived(picker?.options.find((card) => card.id === picker.value));

  onDestroy(() => {
    dragScroll.stop();
    cancelPreview?.();
  });

  export async function open(choice) {
    picker = choice;
    query = '';
    tier = choice.facets ? String(choice.tier ?? '') : '';
    role = '';
    await tick();
    if (!dialog?.open) dialog?.showModal();
    search?.focus({ preventScroll: true });
    if (!results) return;
    const picked = results.querySelector('button[aria-pressed="true"]');
    results.scrollTop = picked
      ? results.scrollTop + picked.getBoundingClientRect().top - results.getBoundingClientRect().top
      : 0;
  }

  export async function inspect(card) {
    picker = null;
    await showDetails(card);
    if (!dialog?.open) dialog?.showModal();
  }

  function context({ meta, kind }) {
    if (kind === 'domain-card') return `${domainLabel(meta.domain, locale)} · ${words.level} ${meta.level}`;
    if (kind === 'class') return meta.domains.map((domain) => domainLabel(domain, locale)).join(' · ');
    if (meta.burden) return [traitLabel(meta.trait ?? '', locale),
      meta.burden === 'Two-Handed' ? locale === 'fr' ? 'Deux mains' : 'Two-handed' : locale === 'fr' ? 'Une main' : 'One-handed'].filter(Boolean).join(' · ');
    if (kind === 'adversary' || kind === 'environment') return `${words.tier} ${meta.tier} · ${roleLabel(meta.role, locale)}`;
    return kindLabel(kind, locale);
  }

  function select(id) {
    if (!picker?.options.some((card) => card.id === id)) return;
    picker.apply(id);
    dialog?.close();
  }

  async function showDetails(card) {
    preview = card;
    detail = undefined;
    cancelPreview?.();
    cancelPreview = requestCatalogueData(asset(`/data/entry/${locale}/${card.id}.json`), (data) => { detail = data; });
    await tick();
    previewButton?.focus();
  }

  async function hideDetails() {
    cancelPreview?.();
    preview = null;
    await tick();
    search?.focus();
  }

  function startDrag(event, id) {
    if (!event.dataTransfer) return;
    event.dataTransfer.setData(dragType, id);
    event.dataTransfer.effectAllowed = 'copy';
    dragging = id;
  }

  function allowDrop(event) {
    if (!dragging || !event.dataTransfer) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    onTarget = true;
  }

  function resetDrag() {
    dragScroll.stop();
    dragging = '';
    onTarget = false;
  }

  function drop(event) {
    if (!dragging) return;
    event.preventDefault();
    const id = event.dataTransfer?.getData(dragType);
    if (id === dragging) select(id);
    resetDrag();
  }

  function closed() {
    resetDrag();
    cancelPreview?.();
    preview = null;
    picker = null;
  }
</script>

<dialog bind:this={dialog} aria-labelledby={heading} onclose={closed}>
  {#if picker || preview}
    <div class="picker">
      <header class="picker-heading">
        <h2 id={heading}>{picker?.label ?? preview.title}</h2>
        <button type="button" class="icon-button" aria-label={words.close} onclick={() => dialog.close()}><Icon name="x" size={19} /></button>
      </header>

      {#if picker}
        <div class="deck" hidden={Boolean(preview)}>
          <div class="pick-controls">
            <div class={['drop', { active: onTarget }]} role="group" aria-label={`${words.dropTarget} ${picker.label}`}
              ondragover={allowDrop} ondragleave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) onTarget = false;
              }} ondrop={drop}>
              {#if selected?.art?.thumbnail}
                <ArtworkThumbnail src={selected.art.thumbnail} />
              {:else}
                <Icon name="cards" size={22} />
              {/if}
              <div>
                <strong>{selected?.title ?? picker.label}</strong>
                <small>{words.drop}</small>
              </div>
            </div>
            <label class="picker-search">
              <Icon name="search" size={17} />
              <input type="search" bind:this={search} bind:value={query} aria-label={words.search} placeholder={words.search} />
            </label>
          </div>
          {#if picker.facets}
            <div class="pick-facets">
              <label>{words.tier}
                <select bind:value={tier} onchange={() => { results.scrollTop = 0; }}>
                  <option value="">{words.all}</option>
                  {#each tiers as item (item)}<option value={String(item)}>{words.tier} {item}</option>{/each}
                </select>
              </label>
              <label>{picker.facets === 'environment' ? words.type : words.role}
                <select bind:value={role} onchange={() => { results.scrollTop = 0; }}>
                  <option value="">{words.all}</option>
                  {#each roles as item (item)}<option value={item}>{roleLabel(item, locale)}</option>{/each}
                </select>
              </label>
            </div>
          {/if}
          <div class="picker-results" bind:this={results} role="group" aria-label={words.allOptions}
            ondragover={(event) => { if (dragging) dragScroll.track(event); }}
            ondragleave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) dragScroll.stop(); }}>
            {#if matches.length}
              <ul class="card-grid">
                {#each matches as card (card.id)}
                  <li>
                    <ChoiceCard {card} picked={picker.value === card.id} onclick={() => select(card.id)}
                      ondragstart={(event) => startDrag(event, card.id)} ondragend={resetDrag}>
                      <small>{context(card)}</small>
                    </ChoiceCard>
                    <button type="button" class="read" aria-label={`${words.details} · ${card.title}`}
                      onclick={() => showDetails(card)}>{words.details}<Icon name="book" size={13} /></button>
                  </li>
                {/each}
              </ul>
            {:else}
              <p class="message" role="status">{words.noMatches}</p>
            {/if}
          </div>
        </div>
      {/if}

      {#if preview}
        {#if picker}
          <div class="preview-actions">
            <button type="button" class="label-button" bind:this={previewButton} onclick={hideDetails}>{words.back}</button>
            <button type="button" class="use-card" onclick={() => select(preview.id)}>{words.useCard}<Icon name="arrow" size={15} /></button>
          </div>
        {/if}
        <div class="picker-results">
          {#if detail}
            <EntryDetail record={detail} {locale} />
          {:else}
            <p class="message" role="status">{detail === null ? words.cardUnavailable : words.loading}</p>
          {/if}
        </div>
      {/if}
    </div>
  {/if}
</dialog>

<style>
  dialog {
    width: min(57rem, calc(100vw - 1.5rem)); max-width: none; max-height: min(88dvh, 52rem);
    padding: 0; color: var(--text); background: var(--surface); border: 1px solid var(--strong-border);
    border-radius: 14px; box-shadow: var(--shadow); overflow: hidden;
  }
  dialog::backdrop { background: #10100ec4; }
  .picker { display: flex; flex-direction: column; max-height: inherit; }
  .deck { display: flex; flex-direction: column; min-height: 0; }
  .deck[hidden] { display: none; }
  .picker-heading, .pick-controls, .preview-actions, .pick-facets { padding: .8rem 1rem; }
  .picker-heading, .preview-actions { display: flex; justify-content: space-between; gap: .75rem; align-items: center; }
  .picker-heading { border-bottom: 1px solid var(--border); }
  .picker-heading h2 { margin: 0; font: 400 var(--section-title-size)/1.08 var(--heading-font); }
  .icon-button { display: grid; place-items: center; padding: .55rem; background: transparent; border: 1px solid var(--border); border-radius: 8px; }
  .icon-button:hover { background: var(--muted-surface); }
  .pick-controls { display: grid; grid-template-columns: minmax(0, 1fr) minmax(10rem, 32%); gap: .8rem; align-items: center; }

  .drop {
    --thumbnail-width: 1.8rem; --thumbnail-height: 2.45rem;

    min-width: 0; display: flex; gap: .65rem; align-items: center; min-height: 3.45rem;
    padding: .42rem .65rem; border: 1px dashed var(--strong-border); border-radius: 8px; background: var(--page);
  }
  .drop.active { background: var(--accent-soft); border-color: var(--accent); }
  small, .message { color: var(--muted); }
  .drop strong, .drop small { display: block; }
  .drop :global(svg) { flex-shrink: 0; color: var(--accent-strong); }
  .picker-search { display: flex; align-items: center; gap: .5rem; border: 1px solid var(--border); padding-inline: .65rem; border-radius: 7px; color: var(--muted); }
  .picker-search:focus-within { outline: 2px solid var(--accent); }
  .picker-search input { width: 100%; min-width: 0; min-height: 2.6rem; padding: 0; background: transparent; border: 0; outline: 0; color: var(--text); }
  .pick-facets { display: flex; flex-wrap: wrap; gap: .55rem 1rem; padding-block-start: 0; }
  .pick-facets label { display: flex; align-items: center; gap: .45rem; color: var(--muted); font-size: .82rem; }
  .pick-facets select { background: var(--page); color: var(--text); border: 1px solid var(--border); border-radius: 6px; padding: .4rem; }
  .picker-results { min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: .3rem 1rem 1rem; }
  .card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(8.9rem, 1fr)); gap: .75rem; margin: 0; padding: 0; list-style: none; }
  .card-grid li { min-width: 0; display: grid; grid-template-rows: 1fr auto; gap: .22rem; }
  .card-grid small { display: block; margin-top: .18rem; font-size: .73rem; }
  .read { display: flex; justify-content: center; align-items: center; gap: .42rem; padding: .34rem; min-height: 2rem; background: transparent; border: 0; border-radius: 6px; color: var(--accent-strong); font-size: .79rem; }
  .read:hover { background: var(--muted-surface); }
  .use-card { display: flex; align-items: center; gap: .5rem; background: var(--accent-soft); color: var(--accent-strong); border: 1px solid var(--strong-border); border-radius: 8px; padding: .5rem .72rem; font-weight: 720; }

  @media (width <= 600px) {
    .pick-controls { grid-template-columns: 1fr; gap: .55rem; }
    .picker-heading, .pick-controls, .preview-actions, .pick-facets { padding-inline: .7rem; }
    .picker-results { padding-inline: .7rem; }
    .card-grid { grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr)); gap: .55rem; }
  }
</style>
