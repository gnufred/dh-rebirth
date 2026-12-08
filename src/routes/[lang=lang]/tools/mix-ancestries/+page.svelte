<script>
  import { asset, resolve } from '$app/paths';
  import { onDestroy, tick } from 'svelte';
  import { createCardDragScroll } from '#lib/card-drag-scroll.js';
  import { browseUrl, normalizeText } from '#lib/catalogue.js';
  import ArtworkFrame from '#lib/components/ArtworkFrame.svelte';
  import ChoiceCard from '#lib/components/ChoiceCard.svelte';
  import Icon from '#lib/components/Icon.svelte';

  let { data } = $props();

  const labels = $derived(data.locale === 'fr' ? {
    title: 'Mélanger les ascendances',
    intro: 'Associez deux ascendances et composez un nouvel héritage.',
    rule: 'Règle des ascendances mixtes',
    mix: 'Mélanger',
    mixing: 'Mélange en cours…',
    reset: 'Tout effacer',
    edit: 'Modifier le mélange',
    slots: ['Première ascendance', 'Deuxième ascendance'],
    drop: 'Déposez une carte',
    remove: 'Retirer',
    pick: 'Choisir les ascendances',
    instruction: 'Glissez deux cartes dans les emplacements ou sélectionnez-les ci-dessous.',
    filter: 'Rechercher une ascendance',
    noMatches: 'Aucune ascendance trouvée.',
    features: 'Choisir les aptitudes',
    featureRule: 'Choisissez la première aptitude d’une ascendance et la deuxième de l’autre.',
    featureNames: ['Première aptitude', 'Deuxième aptitude'],
    count: (count) => `${count}/2 sélectionnées`,
    art: 'Portrait mixte',
  } : {
    title: 'Mix Ancestries',
    intro: 'Bring two ancestries together and create a mixed heritage.',
    rule: 'Mixed ancestry rules',
    mix: 'Mix ancestries',
    mixing: 'Mixing…',
    reset: 'Clear all',
    edit: 'Edit mix',
    slots: ['First ancestry', 'Second ancestry'],
    drop: 'Drop a card',
    remove: 'Remove',
    pick: 'Choose ancestries',
    instruction: 'Drag two cards into the slots or select them below.',
    filter: 'Find an ancestry',
    noMatches: 'No matching ancestries.',
    features: 'Choose features',
    featureRule: 'Pick the first feature from one ancestry and the second from the other.',
    featureNames: ['First feature', 'Second feature'],
    count: (count) => `${count}/2 selected`,
    art: 'Mixed ancestry portrait',
  });

  const defaultSlots = () => ['', ''];
  const slots = [0, 1];
  const sparks = Array.from({ length: 22 }, (_, index) => {
    const angle = index * Math.PI * 2 / 22;
    const reach = 58 + index % 4 * 19;
    return {
      index,
      x: Math.cos(angle) * reach + 'px',
      y: Math.sin(angle) * reach + 'px',
      delay: index % 5 * 24 + 'ms',
    };
  });

  let selected = $state.raw(defaultSlots());
  let featureOwners = $state.raw(defaultSlots());
  let query = $state('');
  let phase = $state('choose');
  let dragging = $state('');
  let dropTarget = $state(-1);
  let resultHeading = $state();
  let mixButton = $state();
  let revealTimeout;
  const dragScroll = createCardDragScroll();

  const roster = $derived(new Map(data.ancestries.map((ancestry) => [ancestry.id, ancestry])));
  const portraits = $derived(new Set(data.portraits));
  const parents = $derived(selected.map((id) => roster.get(id)));
  const ready = $derived(parents.every(Boolean));
  const mixName = $derived(parents.filter(Boolean).map(({ title }) => title).join(' × '));
  const pairKey = $derived(ready ? [...selected].sort().join('--') : '');
  const portrait = $derived(portraits.has(pairKey) ? asset(`/art/mixed/${pairKey}.webp`) : '');
  const filter = $derived(normalizeText(query));
  const visibleAncestries = $derived(filter
    ? data.ancestries.filter(({ title, otherTitle }) => normalizeText(`${title} ${otherTitle ?? ''}`).includes(filter))
    : data.ancestries);
  const featureCount = $derived(featureOwners.filter(Boolean).length);

  onDestroy(() => {
    clearTimeout(revealTimeout);
    dragScroll.stop();
  });

  function place(id, slot) {
    if (phase !== 'choose' || !roster.has(id)) return;
    const next = [...selected];
    const current = next.indexOf(id);
    if (current === slot) return;
    if (current >= 0) next[current] = next[slot];
    next[slot] = id;
    selected = next;
  }

  function remove(slot) {
    if (phase !== 'choose') return;
    selected = selected.map((id, index) => index === slot ? '' : id);
  }

  async function toggle(event, id) {
    const current = selected.indexOf(id);
    if (current >= 0) return remove(current);
    const open = selected.indexOf('');
    place(id, open < 0 ? 1 : open);
    if (selected.every(Boolean)) {
      await tick();
      showRitual(event.detail === 0);
    }
  }

  function showRitual(focusButton) {
    if (focusButton) mixButton?.focus({ preventScroll: true });
    mixButton?.closest('.ritual')?.scrollIntoView({ block: 'nearest' });
  }

  function startDrag(event, id) {
    if (phase !== 'choose' || !event.dataTransfer) return;
    event.dataTransfer.setData('application/x-rebirth-ancestry', id);
    event.dataTransfer.effectAllowed = 'copy';
    dragging = id;
  }

  function trackDragScroll(event) {
    if (dragging) dragScroll.track(event);
  }

  function leaveViewport(event) {
    if (event.relatedTarget === null && (event.clientX <= 0 || event.clientX >= window.innerWidth
      || event.clientY <= 0 || event.clientY >= window.innerHeight)) dragScroll.stop();
  }

  function allowDrop(event, slot) {
    if (!dragging || phase !== 'choose' || !event.dataTransfer) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    dropTarget = slot;
  }

  function leaveDrop(event, slot) {
    if (!event.currentTarget.contains(event.relatedTarget) && dropTarget === slot) dropTarget = -1;
  }

  function endDrag() {
    dragScroll.stop();
    dragging = '';
    dropTarget = -1;
  }

  function drop(event, slot) {
    if (!dragging) return;
    event.preventDefault();
    const id = event.dataTransfer?.getData('application/x-rebirth-ancestry');
    if (id === dragging) place(id, slot);
    endDrag();
  }

  function reset() {
    selected = defaultSlots();
    featureOwners = defaultSlots();
    query = '';
  }

  function prefetchPortrait() {
    if (portrait) new Image().src = portrait;
  }

  function mix() {
    if (!ready || phase !== 'choose') return;
    prefetchPortrait();
    phase = 'mix';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void reveal();
    } else {
      revealTimeout = setTimeout(reveal, 1400);
    }
  }

  async function reveal() {
    if (phase !== 'mix') return;
    clearTimeout(revealTimeout);
    phase = 'result';
    await tick();
    resultHeading?.focus({ preventScroll: true });
  }

  function finishAnimation(event) {
    if (event.target === event.currentTarget && event.pseudoElement === '::before') void reveal();
  }

  async function edit() {
    featureOwners = defaultSlots();
    phase = 'choose';
    await tick();
    showRitual(true);
  }

  function chooseFeature(position, id) {
    const next = [...featureOwners];
    if (next[1 - position] === id) next[1 - position] = '';
    next[position] = id;
    featureOwners = next;
  }
</script>

<svelte:window ondragenter={trackDragScroll} ondragover={trackDragScroll} ondragleave={leaveViewport} onblur={endDrag} />

<svelte:head>
  <title>{labels.title} · DH Rebirth</title>
  <meta name="description" content={labels.intro} />
</svelte:head>

<div class="mixer">
  <header class="page-heading">
    <div>
      <h1>{labels.title}</h1>
      <p>{labels.intro}</p>
    </div>
    <a class="rules-link" href={resolve(browseUrl(data.locale, 'rules', { entry: 'rule--mixed-ancestry' }))}>
      <Icon name="book" size={16} />{labels.rule}<Icon name="arrow" size={14} />
    </a>
  </header>

  {#if phase === 'result'}
    <section class="result" aria-labelledby="mix-name">
      <figure class="mixed-card">
        <div class="mixed-art">
          {#if portrait}
            <img src={portrait} alt={`${labels.art} · ${mixName}`} width="620" height="930" decoding="async" />
          {:else}
            <div class="pair-portrait" role="img" aria-label={mixName}>
              {#each parents as parent (parent.id)}
                {#if parent.art}<img src={asset(parent.art.src)} alt="" decoding="async" />{/if}
              {/each}
              <span><Icon name="star" size={28} /></span>
            </div>
          {/if}
        </div>
      </figure>

      <div class="result-copy">
        <div class="result-heading">
          <h2 id="mix-name" bind:this={resultHeading} tabindex="-1">{mixName}</h2>
          <button type="button" class="label-button edit" onclick={edit}>{labels.edit}</button>
        </div>
        <div class="feature-heading">
          <h3>{labels.features}</h3>
          <span class={{ complete: featureCount === 2 }} role="status">{labels.count(featureCount)}</span>
        </div>
        <p>{labels.featureRule}</p>
        <div class="feature-groups">
          {#each slots as position (position)}
            <fieldset>
              <legend>{labels.featureNames[position]}</legend>
              {#each parents as parent (parent.id)}
                {@const feature = parent.features[position]}
                {@const id = `feature-${position}-${parent.id}`}
                <label class={['feature', { chosen: featureOwners[position] === parent.id }]}>
                  <input type="radio" name={`feature-${position}`} value={parent.id}
                    checked={featureOwners[position] === parent.id}
                    aria-labelledby={`${id}-title`} aria-describedby={id}
                    onchange={() => chooseFeature(position, parent.id)} />
                  <span class="feature-copy">
                    <span id={`${id}-title`}>
                      <small>{parent.title}</small>
                      <strong lang={parent.bodyLanguage}>{feature.title}</strong>
                    </span>
                    <span class="feature-text" {id} lang={parent.bodyLanguage}>{feature.text}</span>
                  </span>
                </label>
              {/each}
            </fieldset>
          {/each}
        </div>
      </div>
    </section>
  {:else}
    <section class={['ritual', { mixing: phase === 'mix' }]} aria-label={labels.mix} aria-busy={phase === 'mix'}>
      <div class="ritual-board">
        {#each slots as slot (slot)}
          {@const parent = parents[slot]}
          <div class={['slot', slot === 0 ? 'first-slot' : 'second-slot', { filled: parent, target: dropTarget === slot }]}
            aria-label={labels.slots[slot]} role="group"
            ondragover={(event) => allowDrop(event, slot)}
            ondragleave={(event) => leaveDrop(event, slot)}
            ondrop={(event) => drop(event, slot)}>
            {#if parent}
              <div class="slot-portrait">
                {#if parent.art}<ArtworkFrame art={parent.art} />{/if}
                <strong>{parent.title}</strong>
              </div>
              <button type="button" class="remove" aria-label={`${labels.remove} ${parent.title}`}
                disabled={phase === 'mix'} onclick={() => remove(slot)}><Icon name="x" size={16} /></button>
            {:else}
              <div class="slot-empty">
                <Icon name="cards" size={24} />
                <strong>{labels.slots[slot]}</strong>
                <span>{labels.drop}</span>
              </div>
            {/if}
          </div>
        {/each}

        <div class={['seal', { ready }]} aria-hidden="true">
          <span class="seal-lines"></span>
          <span class="seal-diamond"></span>
          <span class="seal-mark"><Icon name="star" size={36} /></span>
          {#if phase === 'mix'}
            <div class="burst" onanimationend={finishAnimation}>
              {#each sparks as spark (spark.index)}
                <i style:--x={spark.x} style:--y={spark.y} style:--delay={spark.delay}></i>
              {/each}
            </div>
          {/if}
        </div>
      </div>
      <div class="ritual-actions">
        <button type="button" class="mix-button" bind:this={mixButton} disabled={!ready || phase === 'mix'} onclick={mix} onpointerenter={prefetchPortrait}>
          <Icon name="star" size={17} />{phase === 'mix' ? labels.mixing : labels.mix}
        </button>
        {#if selected.some(Boolean)}
          <button type="button" class="clear" onclick={reset} disabled={phase === 'mix'}>{labels.reset}</button>
        {/if}
      </div>
      <span class="visually-hidden" role="status">{phase === 'mix' ? labels.mixing : parents.filter(Boolean).map(({ title }) => title).join(', ')}</span>
    </section>

    <section class="collection" aria-labelledby="collection-title">
      <header class="collection-heading">
        <div>
          <h2 id="collection-title">{labels.pick}</h2>
          <p>{labels.instruction}</p>
        </div>
        <label class="filter">
          <Icon name="search" size={16} />
          <input type="search" aria-label={labels.filter} placeholder={labels.filter} bind:value={query} />
        </label>
      </header>
      {#if visibleAncestries.length}
        <ul class="ancestry-grid">
          {#each visibleAncestries as ancestry (ancestry.id)}
            {@const picked = selected.includes(ancestry.id)}
            <li>
              <ChoiceCard card={ancestry} {picked} disabled={phase !== 'choose'}
                ondragstart={(event) => startDrag(event, ancestry.id)} ondragend={endDrag}
                onclick={(event) => toggle(event, ancestry.id)} />
            </li>
          {/each}
        </ul>
      {:else}
        <p role="status" class="empty-collection">{labels.noMatches}</p>
      {/if}
    </section>
  {/if}
</div>

<style>
  .mixer { max-width: 90rem; margin-inline: auto; }
  .page-heading, .collection-heading { display: flex; justify-content: space-between; align-items: end; gap: .75rem 1.5rem; }
  .page-heading { margin-block: .22rem 1.35rem; }
  h1 { font-size: var(--page-title-size); }
  h2 { font-size: var(--section-title-size); }
  .mixer h1, .mixer h2, .mixer h3 { margin: 0; font-family: var(--heading-font); font-weight: 400; line-height: 1.02; }
  .page-heading p, .collection-heading p { margin: .4rem 0 0; color: var(--muted); line-height: 1.45; }
  .rules-link { display: inline-flex; align-items: center; gap: .45rem; color: var(--accent-strong); font-size: .86rem; font-weight: 700; text-decoration: none; padding-block: .4rem; }
  .rules-link:hover { text-decoration: underline; text-underline-offset: .25em; }
  .rules-link :global(svg) { flex-shrink: 0; }

  .ritual {
    --gold: #efc38a;
    --seal-size: clamp(4.5rem, 11vw, 8rem);

    position: relative; isolation: isolate; overflow: hidden;
    scroll-margin-block: calc(var(--mast-height) + .75rem) .75rem;
    display: grid; justify-items: center; align-content: center; gap: .9rem;
    min-height: 21rem; padding: 1.35rem .85rem 1.2rem;
    border: 1px solid #6c5a40; border-radius: 12px; box-shadow: var(--shadow);
    background-color: #222820;
    background-image:
      radial-gradient(ellipse at 50% 45%, #94816437, #30332935 38%, transparent 65%),
      repeating-linear-gradient(45deg, transparent 0 23px, #d7bc9410 23px 24px, transparent 24px 48px),
      repeating-linear-gradient(-45deg, transparent 0 23px, #d7bc940b 23px 24px, transparent 24px 48px),
      linear-gradient(110deg, #303b31, #222920 45%, #30291f);
    color: #f7e9d1;
  }

  .ritual::before {
    content: ''; position: absolute; z-index: -1; inset: .48rem;
    border: 1px solid #c7a57634; border-radius: 7px; pointer-events: none;
  }

  .ritual-board {
    --card-width: clamp(6.7rem, 15vw, 10.1rem);
    --card-gap: clamp(.55rem, 2.8vw, 2.3rem);

    display: grid; grid-template-columns: var(--card-width) var(--seal-size) var(--card-width);
    align-items: center; gap: var(--card-gap);
  }

  .slot {
    position: relative; z-index: 1; grid-row: 1;
    display: grid; aspect-ratio: 2 / 3; min-width: 0;
    border-radius: 8px; border: 1px dashed #caab7890;
    background: #14181075;
    transition: box-shadow .2s, border-color .2s, transform .2s;
  }
  .first-slot { grid-column: 1; --direction: 1; --tilt: 20deg; }
  .second-slot { grid-column: 3; --direction: -1; --tilt: -20deg; }
  .slot.filled { border: 1px solid #c7a576b0; box-shadow: 0 10px 24px #100f0aaa; }
  .slot.target { border-color: #ffe3af; box-shadow: 0 0 0 3px #ffd38755, 0 0 30px #ffc27766; transform: scale(1.035); }
  .slot-empty { display: grid; place-content: center; justify-items: center; text-align: center; padding: .36rem; gap: .37rem; }
  .slot-empty :global(svg) { color: var(--gold); margin-block-end: .12rem; }
  .slot-empty strong { font-family: var(--heading-font); font-size: clamp(1.06rem, 2vw, 1.35rem); font-weight: 400; line-height: 1; }
  .slot-empty span { font-size: .7rem; color: #dcc7a9; }
  .slot-portrait { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; background: #363b30; }

  .slot-portrait strong {
    position: absolute; inset: auto 0 0; padding: 1.5rem .3rem .47rem; text-align: center;
    font: 400 clamp(1rem, 2vw, 1.38rem)/1 var(--heading-font); text-shadow: 0 1px 5px #000;
    background: linear-gradient(transparent, #141810ea);
  }

  .remove {
    position: absolute; z-index: 1; top: .25rem; right: .25rem; display: grid; place-items: center;
    width: 2rem; height: 2rem; border: 1px solid #e8c99585; border-radius: 50%; background: #20231dd9; color: #f7e9d1;
  }
  .remove:hover { background: #74533c; }
  .seal { position: relative; isolation: isolate; grid-area: 1 / 2; display: grid; place-items: center; aspect-ratio: 1; color: #d3b68d; }

  .seal::before, .seal::after, .seal-lines, .seal-diamond, .seal-mark {
    position: absolute; border: 1px solid currentcolor; pointer-events: none;
  }
  .seal::before { content: ''; inset: 0; border-radius: 50%; opacity: .46; }
  .seal::after { content: ''; inset: 10%; border-radius: 50%; border-style: dotted; opacity: .64; }
  .seal-lines { inset: 0; border: 0; background: linear-gradient(90deg, transparent 49.5%, currentcolor 50%, transparent 50.5%), linear-gradient(transparent 49.5%, currentcolor 50%, transparent 50.5%); opacity: .28; }
  .seal-diamond { width: 58%; aspect-ratio: 1; rotate: 45deg; opacity: .52; }
  .seal-mark { display: grid; place-items: center; inset: 28%; border: 0; }
  .seal-mark :global(svg) { max-width: 88%; }
  .seal.ready { color: #ffd99f; filter: drop-shadow(0 0 8px #f4a35ca0); }

  .ritual-actions { display: grid; place-items: center; position: relative; width: 100%; }

  .mix-button {
    display: flex; align-items: center; gap: .6rem; padding: .66rem 1.25rem;
    min-height: 42px; border-radius: 6px; border: 1px solid #ffdb9d;
    background: #f0c58c; color: #342215; font-size: .89rem; font-weight: 780;
    box-shadow: 0 4px 17px #da925632;
  }
  .mix-button:disabled { opacity: .55; cursor: default; }
  .mix-button:hover:enabled { background: #ffdca7; box-shadow: 0 4px 21px #da925660; }
  .clear { position: absolute; right: .5rem; bottom: 0; padding: .5rem .45rem; border: 0; background: transparent; color: #e4d3b8; font-size: .76rem; }
  .clear:hover:enabled { color: #fff3de; text-decoration: underline; }
  .ritual :focus-visible { outline-color: #ffe1ad; }

  .mixing .slot { pointer-events: none; animation: converge .92s cubic-bezier(.58,.04,.3,1) both; }
  .mixing .remove { opacity: 0; }
  .mixing .seal { z-index: 2; animation: charge 1.17s ease-out both; }
  .mixing .seal-lines { animation: turn .96s cubic-bezier(.5,0,.2,1) both; }
  .burst { position: absolute; z-index: 3; inset: 0; display: grid; place-items: center; pointer-events: none; }

  .burst::before, .burst::after {
    content: ''; position: absolute; inset: 42%; border-radius: 50%;
    background: #fff4d8; box-shadow: 0 0 24px 12px #fbd19d, 0 0 70px 30px #e8946eaa;
    animation: flare 1.12s ease-out both;
  }

  .burst::after {
    background: transparent; border: 1px solid #fff3cf;
    box-shadow: 0 0 12px #ffbd82, inset 0 0 10px #ffbd82;
    animation-name: wave;
  }

  .burst i {
    grid-area: 1 / 1; display: block; width: 4px; height: 4px; background: #fff3ce;
    transform: rotate(45deg); box-shadow: 0 0 6px 2px #ffc98f;
    animation: spark .64s cubic-bezier(.12,.67,.49,1) calc(.43s + var(--delay)) both;
  }

  @keyframes converge {
    0% { transform: none; opacity: 1; }
    25% { transform: translateX(calc(var(--direction) * -.5rem)) rotate(calc(var(--tilt) * -.2)); }
    63% { opacity: 1; }
    88%, 100% { transform: translateX(calc(var(--direction) * (var(--card-width) / 2 + var(--card-gap) + var(--seal-size) / 2))) rotate(var(--tilt)) scale(.12); opacity: 0; }
  }

  @keyframes charge { 0% { scale: 1; } 49% { filter: drop-shadow(0 0 24px #ffcd8b); scale: 1.1; } 100% { scale: 1.32; } }

  @keyframes turn { to { rotate: 210deg; } }

  @keyframes flare { 0%, 41% { opacity: 0; scale: .35; } 57% { opacity: .93; scale: 1.3; } 100% { opacity: 0; scale: 2.4; } }

  @keyframes wave { 0%, 49% { opacity: 0; scale: .5; } 63% { opacity: .9; } 100% { opacity: 0; scale: 10; } }

  @keyframes spark { 0% { opacity: 0; } 22% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x), var(--y)) rotate(185deg) scale(.3); } }

  .collection { margin-top: 1.45rem; }
  .collection-heading { margin-bottom: .85rem; }

  .filter {
    display: flex; align-items: center; gap: .55rem; min-width: min(100%, 15.5rem);
    min-height: 40px; padding: .2rem .65rem; border: 1px solid var(--border);
    border-radius: 7px; background: var(--surface); color: var(--muted);
  }
  .filter:focus-within { outline: 2px solid var(--accent); outline-offset: 2px; }
  .filter :global(svg) { flex-shrink: 0; }
  .filter input { border: 0; background: transparent; color: var(--text); min-width: 0; width: 100%; min-height: 36px; outline: none; }
  .filter input::placeholder { color: var(--muted); }
  .ancestry-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(8.15rem, 1fr)); gap: .72rem; margin: 0; padding: 0; list-style: none; }
  .ancestry-grid li { min-width: 0; }
  .empty-collection { padding: .75rem; border: 1px dashed var(--border); border-radius: 7px; color: var(--muted); }

  .result {
    display: grid; grid-template-columns: minmax(9rem, 29%) minmax(0, 1fr); align-items: start;
    gap: clamp(.85rem, 2.25vw, 2rem); padding: var(--panel-inset);
    border: 1px solid var(--border); border-radius: 12px; background: var(--surface); box-shadow: var(--shadow);
    animation: reveal .44s ease-out both;
  }

  @keyframes reveal { from { opacity: 0; transform: translateY(.35rem); } }

  .mixed-card {
    padding: .42rem; margin: 0; overflow: hidden; border: 1px solid #957b56; border-radius: 8px;
    background: #252a22; color: #f7e9d1; box-shadow: 0 8px 18px #241e183a;
  }
  .mixed-art { aspect-ratio: 2 / 3; overflow: hidden; border-radius: 4px; background: var(--muted-surface); }
  .mixed-art > img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .pair-portrait { position: relative; display: grid; grid-template-columns: 1fr 1fr; height: 100%; }
  .pair-portrait img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .pair-portrait span { position: absolute; inset: 48% auto auto 50%; display: grid; place-items: center; width: 2.6rem; aspect-ratio: 1; translate: -50% -50%; border: 1px solid #e6c692; border-radius: 50%; background: #292b23; color: #e6c692; }
  .result-heading, .feature-heading { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .35rem .55rem; }
  .result-heading { padding-bottom: .72rem; margin-bottom: .9rem; border-bottom: 1px solid var(--border); }
  .result-heading h2 { font-size: clamp(1.85rem, 4vw, 3.2rem); }
  .edit { flex-shrink: 0; white-space: nowrap; color: var(--accent-strong); }
  .edit:hover { border-color: var(--accent); }
  .feature-heading h3 { font-size: 1.75rem; }
  .feature-heading span { font-size: .76rem; color: var(--muted); font-weight: 680; }
  .feature-heading .complete { color: var(--forest); }
  .result-copy > p { margin: .45rem 0 .85rem; color: var(--muted); }
  .feature-groups { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .85rem; }
  fieldset { display: grid; align-content: start; gap: .48rem; min-width: 0; padding: 0; margin: 0; border: 0; }
  legend { margin-bottom: .35rem; padding: 0; color: var(--accent-strong); font-size: .78rem; font-weight: 760; }
  .feature { display: flex; align-items: start; gap: .44rem; min-width: 0; padding: .58rem .65rem; border: 1px solid var(--border); border-radius: 7px; background: var(--page); cursor: pointer; }
  .feature:hover { border-color: var(--strong-border); }
  .feature.chosen { border-color: var(--accent); background: var(--accent-soft); }
  .feature input { margin: .14rem .06rem 0 0; accent-color: var(--accent-strong); }
  .feature-copy { min-width: 0; }
  .feature strong, .feature small { display: block; overflow-wrap: anywhere; }
  .feature small { color: var(--muted); font-size: .73rem; }
  .feature-text { display: block; margin-top: .28rem; color: var(--muted); font-size: .84rem; line-height: 1.45; overflow-wrap: anywhere; }
  .visually-hidden { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

  @media (width <= 1050px) and (width >= 681px) {
    .result { grid-template-columns: minmax(9rem, 25%) minmax(0, 1fr); }
  }

  @media (width <= 680px) {
    .page-heading, .collection-heading { align-items: start; flex-direction: column; }
    .page-heading { margin-bottom: .78rem; }
    .ritual { min-height: 0; padding-block: 1.15rem .9rem; gap: .7rem; }
    .filter { align-self: stretch; }
    .collection { margin-top: 1.15rem; }
    .ancestry-grid { grid-template-columns: repeat(auto-fill, minmax(6.1rem, 1fr)); gap: .6rem; }
    .clear { right: 0; max-width: 5rem; line-height: 1.1; }
  }

  @media (width <= 560px) {
    .result { grid-template-columns: minmax(0, 1fr); }
    .mixed-card { width: min(100%, 13rem); justify-self: center; }
  }

  @media (width <= 360px) {
    .ritual { --seal-size: 3.1rem; }
    .ritual-board { --card-width: 6rem; --card-gap: .4rem; }
    .feature-groups { grid-template-columns: minmax(0, 1fr); }
  }
</style>
