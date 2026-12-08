<script>
  import { asset, resolve } from '$app/paths';
  import { browser } from '$app/environment';
  import { page } from '$app/state';
  import ArtworkFrame from '#lib/components/ArtworkFrame.svelte';
  import GuideLinks from '#lib/components/GuideLinks.svelte';
  import ReadingContent from '#lib/components/ReadingContent.svelte';
  import { readFragment, revealFragment } from '#lib/fragments.js';
  import Icon from '#lib/components/Icon.svelte';
  import { guideLabel, guideUrl } from '#lib/guide.js';

  let { data } = $props();
  const guide = $derived(data.guide);
  const locale = $derived(data.locale);
  const words = $derived(locale === 'fr' ? {
    contents: 'Sur cette page',
    sources: 'Sources',
    next: 'Pour continuer',
    catalogue: 'Ouvrir dans le catalogue',
    example: 'Exemple à la table',
    cards: 'Cartes du domaine',
    expandCards: 'Déplier toutes les cartes',
    collapseCards: 'Replier toutes les cartes',
  } : {
    contents: 'On this page',
    sources: 'Sources',
    next: 'Keep reading',
    catalogue: 'Open in the catalogue',
    example: 'At the table',
    cards: 'Domain cards',
    expandCards: 'Expand all cards',
    collapseCards: 'Collapse all cards',
  });
  const fragment = $derived(browser ? readFragment(page.url.hash) : '');
  const contents = $derived([
    ...guide.sections.map(({ id, title }) => ({ id, title })),
    ...(guide.sources?.length ? [{ id: 'guide-sources', title: words.sources }] : []),
    ...(guide.following?.length ? [{ id: 'guide-following', title: words.next }] : []),
  ]);
  const currentSection = $derived(guide.sections.find((section) => section.entries?.some((entry) => entry.id === fragment))?.id ?? fragment);
  const hasDomainCards = $derived(guide.type === 'domain' && guide.sections.some((section) => section.entries?.length));

  /** @param {HTMLButtonElement} button @param {boolean} open */
  function setCardsOpen(button, open) {
    const cards = /** @type {NodeListOf<HTMLDetailsElement> | undefined} */ (
      button.closest('article')?.querySelectorAll('details.domain-card')
    );
    for (const card of cards ?? []) card.open = open;
  }

  /** @param {HTMLElement} container */
  function revealGuideFragment(container) {
    if (!guide.id) return;
    return revealFragment(container, fragment, (target) => {
      // Open the card before measuring the position of its contents.
      for (let details = target.closest('details'); details; details = details.parentElement?.closest('details') ?? null) {
        details.open = true;
      }
      const { top } = target.getBoundingClientRect();
      const mastheadHeight = document.querySelector('.masthead')?.getBoundingClientRect().height ?? 0;
      if (top < mastheadHeight + 10 || top > window.innerHeight * 0.75) {
        target.scrollIntoView({ block: 'start' });
      }
    });
  }
</script>

<svelte:head>
  <title>DH Rebirth · {guide.title}</title>
  {#if guide.intro}<meta name="description" content={guide.intro} />{/if}
</svelte:head>

{#snippet facts(items)}
  <dl class="facts">
    {#each items as item (item.label)}
      <div><dt>{item.label}</dt><dd>{item.value}</dd></div>
    {/each}
  </dl>
{/snippet}

<div class="guide" {@attach revealGuideFragment}>
  {#if guide.id !== 'home'}
    <a class="guide-back" href={resolve(guideUrl(locale))}>
      <Icon name="book" size={17} />{guideLabel(locale)}
    </a>
  {/if}

  <header class={['guide-header', { 'artwork-header': guide.art?.src, landscape: guide.type === 'home' }]}>
    {#if guide.art?.src}
      <img class="header-art guide-art" src={asset(guide.art.src)} alt={guide.art.alt ?? ''} width={guide.art.width} height={guide.art.height}
        decoding="async" fetchpriority="high" />
    {/if}
    <div class="guide-header-copy">
      {#if guide.edition}<p class="guide-edition">{guide.edition}</p>{/if}
      <h1>{guide.title}</h1>
      {#if guide.intro}<p class="guide-intro">{guide.intro}</p>{/if}
      {#if guide.facts?.length}{@render facts(guide.facts)}{/if}
    </div>
  </header>

  <div class={['guide-layout', { 'with-contents': contents.length > 1 }]}>
    {#if contents.length > 1}
      <nav class="contents" aria-label={words.contents}>
        <p>{words.contents}</p>
        <ul>
          {#each contents as item (item.id)}
            <li><a href={`#${encodeURIComponent(item.id)}`} aria-current={currentSection === item.id ? 'location' : undefined}>{item.title}</a></li>
          {/each}
        </ul>
      </nav>
    {/if}

    <article class="guide-article" aria-label={guide.title}>
      {#if guide.links?.length}<GuideLinks links={guide.links} />{/if}
      {#if hasDomainCards}
        <div class="card-controls" role="group" aria-label={words.cards}>
          <button type="button" onclick={(event) => setCardsOpen(event.currentTarget, true)}>{words.expandCards}</button>
          <button type="button" onclick={(event) => setCardsOpen(event.currentTarget, false)}>{words.collapseCards}</button>
        </div>
      {/if}
      {#each guide.sections as section (section.id)}
        <section class={['guide-section', section.art?.src && 'with-artwork']} id={section.id} aria-labelledby={`heading-${section.id}`}>
          {#if section.art?.src}
            <img class="section-art" src={asset(section.art.src)} alt="" width={section.art.width} height={section.art.height}
              loading="lazy" decoding="async" />
          {/if}
          <div class="section-copy">
            <h2 id={`heading-${section.id}`}>{section.title}</h2>
            {#if section.lead}<p class="section-lead">{section.lead}</p>{/if}
            {#if section.paragraphs?.length}
              <div class="section-prose">
                {#each section.paragraphs as paragraph, index (`${paragraph}:${index}`)}<p>{paragraph}</p>{/each}
              </div>
            {/if}
            {#if section.steps?.length}
              <ol class="campaign-steps">
                {#each section.steps as step, index (`${step}:${index}`)}<li>{step}</li>{/each}
              </ol>
            {/if}
            {#if section.facts?.length}{@render facts(section.facts)}{/if}
            {#if section.points?.length}
              <ul class="section-points">
                {#each section.points as point (point.title)}
                  <li><h3>{point.title}</h3><p>{point.text}</p></li>
                {/each}
              </ul>
            {/if}
            {#if section.body?.length}
              <div class="lesson-prose"><ReadingContent nodes={section.body} /></div>
            {/if}
            {#if section.example}
              <div class="table-example">
                <span class="example-icon"><Icon name="dice" size={22} /></span>
                <div><h3>{section.example.title || words.example}</h3><p>{section.example.text}</p></div>
              </div>
            {/if}
            {#if section.links?.length}<GuideLinks links={section.links} />{/if}

            {#if section.entries?.length}
              <div class="card-list">
                {#each section.entries as entry (entry.id)}
                  <details id={entry.id} class="domain-card">
                    <summary class={{ illustrated: Boolean(entry.art?.src) }}>
                      {#if entry.art?.src}<ArtworkFrame art={entry.art} />{/if}
                      <span class="card-caption">
                        <strong>{entry.title}</strong>
                        {#if entry.facts?.length}
                          <span class="card-facts">
                            {#each entry.facts as fact (fact.label)}
                              <span>{fact.label} <b>{fact.value}</b></span>
                            {/each}
                          </span>
                        {/if}
                      </span>
                      <span class="card-toggle" aria-hidden="true"></span>
                    </summary>
                    <div class="card-body">
                      {#if entry.intro}<p class="section-lead">{entry.intro}</p>{/if}
                      <div class="lesson-prose"><ReadingContent nodes={entry.body} /></div>
                      {#if entry.href}
                        <a class="catalogue-link" href={resolve(entry.href)}>{words.catalogue}<Icon name="arrow" size={15} /></a>
                      {/if}
                      {#if entry.sources?.length}<GuideLinks links={entry.sources} format="reference" />{/if}
                    </div>
                  </details>
                {/each}
              </div>
            {/if}
            {#if section.sources?.length}<GuideLinks links={section.sources} format="reference" />{/if}
          </div>
        </section>
      {/each}

      {#if guide.sources?.length}
        <section class="guide-section" id="guide-sources" aria-labelledby="guide-sources-heading">
          <h2 id="guide-sources-heading">{words.sources}</h2>
          <GuideLinks links={guide.sources} format="reference" />
        </section>
      {/if}
      {#if guide.following?.length}
        <section class="guide-section" id="guide-following" aria-labelledby="guide-following-heading">
          <h2 id="guide-following-heading">{words.next}</h2>
          <GuideLinks links={guide.following} />
        </section>
      {/if}
    </article>
  </div>
</div>

<style>
  .guide {
    --guide-offset: calc(var(--mast-height) + 1.15rem);

    max-width: 103rem;
    margin-inline: auto;
  }

  .guide-back {
    display: inline-flex;
    align-items: center;
    gap: .45rem;
    margin: 0 0 .92rem;
    color: var(--accent-strong);
    font-weight: 720;
    font-size: .85rem;
    text-decoration: none;
  }


  .guide-header {
    padding: var(--panel-inset);
    border: 1px solid var(--border);
    border-radius: 12px;
    background: var(--surface);
    box-shadow: var(--shadow);
  }

  .guide-header-copy { min-width: 0; }

  .guide-header h1 {
    margin: 0;
    max-width: 19ch;
    color: var(--text);
    font: 400 var(--page-title-size)/1.02 var(--heading-font);
    letter-spacing: -.025em;
    overflow-wrap: break-word;
    text-wrap: balance;
  }

  .guide-intro {
    max-width: 64ch;
    margin: .6rem 0 0;
    color: var(--muted);
    font-size: clamp(1rem, 1.18vw, 1.12rem);
    line-height: 1.62;
  }

  .guide-edition {
    display: inline-block;
    margin: 0 0 .72rem;
    padding: .24rem .55rem;
    border-radius: 5px;
    color: var(--accent-strong);
    background: var(--accent-soft);
    font-size: .75rem;
    font-weight: 700;
  }

  .guide-art {
    border-radius: 8px;
    background: var(--muted-surface);
  }

  .guide-layout { margin-top: var(--section-space); min-width: 0; }

  .guide-layout.with-contents {
    display: grid;
    grid-template-columns: clamp(11.5rem, 20%, 15.5rem) minmax(0, 1fr);
    align-items: start;
    gap: clamp(1rem, 2vw, 1.9rem);
  }

  .contents {
    position: sticky;
    top: var(--guide-offset);
    max-height: calc(100dvh - var(--guide-offset) - 1rem);
    overflow: auto;
    padding: .85rem .75rem;
    border: 1px solid var(--border);
    border-radius: 9px;
    background: var(--surface);
    scrollbar-width: thin;
  }

  .contents p { margin: 0 .45rem .45rem; color: var(--faint); font-size: .79rem; font-weight: 730; }
  .contents ul { display: grid; gap: .08rem; margin: 0; padding: 0; list-style: none; }

  .contents a {
    display: block;
    padding: .47rem .5rem;
    border-radius: 5px;
    color: var(--muted);
    font-size: .85rem;
    font-weight: 620;
    line-height: 1.35;
    text-decoration: none;
    overflow-wrap: anywhere;
  }

  .contents a:hover { background: var(--muted-surface); color: var(--text); }
  .contents a[aria-current] { background: var(--accent-soft); color: var(--accent-strong); }
  .guide-article { display: grid; min-width: 0; max-width: 79rem; gap: var(--section-space); }
  .guide-section { min-width: 0; scroll-margin-top: var(--guide-offset); }
  .guide-section + .guide-section { border-top: 1px solid var(--border); padding-top: var(--section-space); }

  .guide-section.with-artwork {
    display: grid;
    grid-template-columns: minmax(0, min(32%, 15rem)) minmax(0, 1fr);
    align-items: start;
    gap: clamp(1rem, 3vw, 2rem);
  }
  .section-copy { min-width: 0; }
  .section-art { display: block; width: 100%; height: auto; border-radius: .55rem; background: var(--page); }

  .guide-section h2 {
    margin: 0 0 .61rem;
    color: var(--text);
    font: 400 var(--section-title-size)/1.06 var(--heading-font);
    letter-spacing: -.02em;
    overflow-wrap: break-word;
  }

  .section-lead, .section-prose, .lesson-prose { max-width: 76ch; }
  .section-lead { color: var(--muted); font-size: 1.04rem; font-weight: 580; line-height: 1.6; margin: .58rem 0 .65rem; }
  .section-prose, .lesson-prose, .table-example { line-height: 1.68; }
  .campaign-steps { display: grid; max-width: 76ch; gap: .55rem; margin: .75rem 0 1rem; padding-inline-start: 1.4rem; line-height: 1.62; }
  .campaign-steps li { padding-inline-start: .25rem; }
  .campaign-steps li::marker { color: var(--accent-strong); font-weight: 720; }
  .section-prose p, .lesson-prose :global(p) { margin: 0 0 .78em; }
  .lesson-prose { overflow-wrap: anywhere; }
  .lesson-prose :global([id]), .domain-card { scroll-margin-top: var(--guide-offset); }
  .lesson-prose :global(h2), .lesson-prose :global(h3), .lesson-prose :global(h4) { font-family: var(--heading-font); line-height: 1.13; margin: 1.13em 0 .38em; }
  .lesson-prose :global(h2) { font-size: 1.6rem; }
  .lesson-prose :global(h3) { font-size: 1.37rem; }
  .lesson-prose :global(h4) { font-size: 1.19rem; }
  .lesson-prose :global(a) { color: var(--accent-strong); text-underline-offset: .19em; }
  .lesson-prose :global(ul), .lesson-prose :global(ol) { margin-block: .52rem .9rem; padding-inline-start: 1.4em; }
  .lesson-prose :global(li + li) { margin-top: .26em; }
  .lesson-prose :global(table) { border-collapse: collapse; display: block; width: max-content; max-width: 100%; overflow: auto; margin-block: .7rem; }
  .lesson-prose :global(th), .lesson-prose :global(td) { padding: .4rem .55rem; border: 1px solid var(--border); text-align: start; }
  .lesson-prose :global(th) { background: var(--muted-surface); }
  .lesson-prose :global(img) { height: auto; }
  .lesson-prose > :global(:first-child) { margin-top: 0; }
  .lesson-prose > :global(:last-child) { margin-bottom: 0; }

  .facts { display: flex; flex-wrap: wrap; gap: .48rem; margin: 1rem 0; }
  .facts div { min-width: 0; padding: .46rem .67rem; border: 1px solid var(--border); border-radius: 6px; background: var(--muted-surface); }
  .facts dt { color: var(--muted); font-size: .74rem; font-weight: 590; }
  .facts dd { margin: .16rem 0 0; font-weight: 730; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  .guide-header .facts:last-child { margin-bottom: 0; }

  .section-points {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15.5rem), 1fr));
    gap: .68rem;
    margin: .88rem 0 1.05rem;
    padding: 0;
    list-style: none;
  }

  .section-points li, .table-example {
    padding: .92rem 1rem;
    border: 1px solid var(--border);
    border-radius: 7px;
    background: var(--surface);
  }

  .section-points h3, .table-example h3 { margin: 0 0 .3rem; font-size: 1rem; line-height: 1.35; }
  .section-points p, .table-example p { margin: 0; line-height: 1.58; max-width: 68ch; }

  .table-example {
    display: flex;
    align-items: flex-start;
    gap: .76rem;
    max-width: 77ch;
    margin: 1rem 0;
    border-color: var(--strong-border);
    background: var(--forest-soft);
  }

  .example-icon { flex-shrink: 0; color: var(--forest); }
  .guide-section > :global(.guide-links:not(:first-child)), .section-copy > :global(.guide-links:not(:first-child)) { margin-block-start: .72rem; }
  .card-controls { display: flex; flex-wrap: wrap; gap: .38rem; margin-bottom: -.35rem; }
  .card-controls button { min-height: 36px; padding: .3rem .63rem; border: 1px solid var(--border); border-radius: 6px; background: var(--surface); color: var(--accent-strong); font-size: .79rem; font-weight: 680; }
  .card-controls button:hover { border-color: var(--strong-border); background: var(--accent-soft); }

  .card-list {
    display: grid;
    align-items: start;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 14.8rem), 1fr));
    gap: .84rem;
    margin-top: .72rem;
  }
  .domain-card { min-width: 0; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); }
  .domain-card[open], .domain-card:hover { border-color: var(--strong-border); }
  .domain-card[open] { grid-column: 1 / -1; }

  .domain-card summary {
    display: flex;
    align-items: center;
    gap: .76rem;
    min-height: 3.1rem;
    padding: .63rem .9rem;
    border-radius: 8px;
    list-style: none;
    cursor: pointer;
  }

  .domain-card:not([open]) summary.illustrated {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0 .3rem;
    padding: 0;
  }
  .domain-card summary::-webkit-details-marker { display: none; }
  .domain-card summary:hover, .domain-card[open] summary { background: var(--muted-surface); }
  .domain-card[open] summary { border-bottom: 1px solid var(--border); border-radius: 7px 7px 0 0; }

  .domain-card summary > :global(.artwork-frame) {
    --artwork-radius: 6px 6px 0 0;

    grid-column: 1 / -1;
  }

  .domain-card[open] summary > :global(.artwork-frame) {
    --artwork-radius: 5px;
    --artwork-ratio: auto;
    --artwork-backdrop-display: none;

    flex: 0 0 auto;
    width: min(40%, 15rem);
  }
  .card-caption { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .domain-card:not([open]) .illustrated .card-caption { padding: .65rem 0 .65rem .75rem; }
  .card-caption > strong { display: block; font-size: 1rem; font-weight: 750; }
  .card-facts { display: flex; flex-wrap: wrap; gap: .15rem .65rem; margin-top: .18rem; color: var(--muted); font-size: .78rem; }
  .card-facts b { color: var(--text); font-weight: 660; }
  .card-toggle { width: .44rem; height: .44rem; margin-inline-end: .12rem; border: solid var(--accent); border-width: 0 1.5px 1.5px 0; transform: rotate(45deg); }
  .domain-card[open] .card-toggle { transform: rotate(225deg); }
  .domain-card:not([open]) .illustrated .card-toggle { margin-inline-end: .75rem; }
  .card-body { padding: .82rem .95rem 1rem; }
  .catalogue-link { display: inline-flex; gap: .43rem; align-items: center; margin: .62rem 0 0; color: var(--accent-strong); font-size: .84rem; font-weight: 730; text-decoration: none; }
  .guide-back:hover, .catalogue-link:hover { text-decoration: underline; text-underline-offset: .2em; }

  @media (width <= 1000px) {
    .guide-layout.with-contents { grid-template-columns: minmax(0, 1fr); gap: 1.15rem; }
    .contents { position: static; max-height: none; padding: .63rem .67rem; }
    .contents p { margin: 0 0 .44rem; }
    .contents ul { display: flex; gap: .32rem; overflow-x: auto; padding: .24rem .24rem .42rem; scrollbar-width: thin; }
    .contents li { flex: 0 0 auto; }
    .contents a { padding: .36rem .46rem; background: var(--muted-surface); }
  }

  @media (width <= 700px) {
    .guide-section.with-artwork { grid-template-columns: minmax(0, 1fr); }
    .section-art { width: auto; max-height: min(24svh, 13rem); }
  }

  @media (width <= 580px) {
    .card-list { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .6rem; }
    .contents a { font-size: .79rem; }
  }
</style>
