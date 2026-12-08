<script>
  import { asset, resolve } from '$app/paths';
  import { browseUrl, categories, quickReferences } from '#lib/catalogue.js';
  import { categoryArtwork } from '#lib/category-artwork.js';
  import Icon from '#lib/components/Icon.svelte';
  import { guideLabel, guideUrl } from '#lib/guide.js';

  let { data } = $props();
  const locale = $derived(data.locale);
  const fr = $derived(locale === 'fr');
  const words = $derived(fr ? {
    title: 'Guide de terrain', description: 'Les règles, cartes et adversaires de Daggerheart à portée de main pendant la partie.',
    bestiary: 'Explorer le bestiaire', browse: 'Parcourir les règles', quick: 'À portée de main', collection: 'Parcourir le guide',
    source: 'Sources et périmètre', entries: 'entrées',
  } : {
    title: 'The Field Guide', description: 'Daggerheart rules, cards, and adversaries at your fingertips when the table needs them.',
    bestiary: 'Explore the bestiary', browse: 'Browse the rules', quick: 'Quick reference', collection: 'Browse the guide',
    source: 'Sources & coverage', entries: 'entries',
  });
  const number = $derived(new Intl.NumberFormat(locale));
</script>

<svelte:head><title>DH Rebirth · {words.title}</title><meta name="description" content={words.description} /></svelte:head>

<div class="dashboard">
  <section class="cover artwork-header landscape" aria-labelledby="page-title">
    <img class="header-art cover-art" src={asset('/art/cover.webp')} alt="" width="1200" height="800" fetchpriority="high" />
    <div class="cover-content">
      <h1 id="page-title">{words.title}</h1>
      <p class="intro">{words.description}</p>
      <div class="cover-links">
        <a class="main-button" href={resolve(guideUrl(locale))}><Icon name="book" size={19} />{guideLabel(locale)}<Icon name="arrow" size={16} /></a>
        <a class="second-button" href={resolve(browseUrl(locale, 'bestiary', { entry: 'adversary--acid-burrower' }))}><Icon name="paw" size={19} />{words.bestiary}</a>
        <a class="second-button" href={resolve(browseUrl(locale, 'rules'))}>{words.browse}<Icon name="arrow" size={16} /></a>
      </div>
    </div>
  </section>

  <section class="home-section" aria-labelledby="quick-title">
    <h2 id="quick-title">{words.quick}</h2>
    <div class="quick-grid">
      {#each quickReferences as item (item.id)}
        <a href={resolve(browseUrl(locale, item.category, { entry: item.id }))}>
          <span class="tile-icon"><Icon name={item.icon} size={23} /></span>
          <span class="quick-copy"><strong>{item[locale][0]}</strong><small>{item[locale][1]}</small></span>
          <span class="tail"><Icon name="arrow" size={16} /></span>
        </a>
      {/each}
    </div>
  </section>

  <section class="home-section" aria-labelledby="browse-title">
    <div class="section-heading"><h2 id="browse-title">{words.collection}</h2><a href={resolve(browseUrl(locale, 'resources', { entry: 'resource--sources' }))}>{words.source}<Icon name="diagonal" size={14} /></a></div>
    <div class="category-grid">
      {#each categories as category (category.id)}
        {@const illustration = data.dashboard.categoryArt[category.id]}
        {@const art = illustration ?? categoryArtwork(category.id)}
        <a class="art-tile" href={resolve(browseUrl(locale, category.id))}>
          <img class="category-art" src={asset(art.thumbnail ?? art.src)} alt="" width={art.width}
            height={art.height} loading="lazy" decoding="async" />
          <span class="category-copy">
            <strong>{category[locale][0]}</strong>
            {#if !illustration}<small>{category[locale][1]}</small>{/if}
            <small>{number.format(data.dashboard.counts[category.id])} {words.entries}</small>
          </span>
        </a>
      {/each}
    </div>
  </section>
</div>

<style>
  .dashboard { display: grid; gap: var(--section-space); }
  .cover { max-width: 100%; padding: var(--panel-inset); border-radius: 14px; border: 1px solid #614a30; background: #2a2a20; box-shadow: var(--shadow); color: #f8edda; }
  .cover-art { border-radius: 8px; }
  .cover-content { min-width: 0; }
  .cover h1 { font: 400 var(--page-title-size)/1.02 var(--heading-font); letter-spacing: -.035em; margin: 0; }
  .intro { color: #eee1cb; font-size: clamp(.97rem, 1.15vw, 1.1rem); max-width: 33rem; line-height: 1.55; margin: .7rem 0 1rem; }
  .cover-links { display: flex; flex-wrap: wrap; gap: .68rem .8rem; align-items: center; }
  .cover-links a { min-height: 42px; display: flex; gap: .51rem; align-items: center; justify-content: center; font-weight: 760; padding: .64rem .87rem; border-radius: 8px; text-decoration: none; font-size: .88rem; }
  .main-button { background: #e6b778; color: #302316; }
  .main-button:hover { background: #f3c995; }
  .second-button { border: 1px solid #bca68491; color: #f4e3cb; background: #28231b8a; }
  .second-button:hover { background: #352c21; }
  .home-section { min-width: 0; }
  .home-section h2 { font: 400 var(--section-title-size)/1.05 var(--heading-font); margin: 0 0 .7rem; letter-spacing: -.018em; }
  .quick-grid { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: .8rem; }
  .quick-grid a, .category-grid a { min-width: 0; display: flex; gap: .75rem; align-items: center; padding: .82rem .85rem; background: var(--surface); border: 1px solid var(--border); border-radius: 10px; text-decoration: none; transition: background .15s, border-color .15s; }
  .quick-grid a { min-height: 83px; }
  .quick-grid strong, .category-grid strong { font-size: .92rem; font-weight: 760; display: block; margin-bottom: .22rem; line-height: 1.2; }
  .quick-grid small, .category-grid small { display: block; color: var(--muted); font-size: .77rem; line-height: 1.33; }
  .tile-icon { flex-shrink: 0; display: grid; place-items: center; width: 2.65rem; height: 2.65rem; border-radius: 8px; color: var(--accent); background: var(--accent-soft); }
  .tail { margin-left: auto; color: var(--faint); flex: 0 0 auto; display: grid; place-items: center; }
  .section-heading { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
  .section-heading a { flex-shrink: 0; color: var(--accent); display: inline-flex; gap: .3rem; align-items: center; padding-bottom: .55rem; font-size: .8rem; font-weight: 700; text-decoration: none; }
  .category-grid { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: .8rem; }
  .category-grid a { min-height: 81px; }
  .section-heading a:hover { text-decoration: underline; }
  .quick-grid a:hover, .category-grid a:hover { border-color: var(--strong-border); background: var(--surface-raised); }
  .category-grid a.art-tile { padding: .45rem; align-items: center; }
  .category-art { flex: 0 0 auto; width: min(40%, 7.5rem); height: auto; border-radius: 6px; }
  .category-copy, .quick-copy { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
  .category-copy small + small { margin-top: .2rem; }

  @media (width <= 1250px) {
    .quick-grid { grid-template-columns: repeat(2, minmax(0,1fr)); }
    .quick-grid a { min-height: 65px; }
  }

  @media (width <= 950px) { .category-grid { grid-template-columns: repeat(2, minmax(0,1fr)); } }

  @media (width <= 680px) {
    .quick-grid, .category-grid { gap: .55rem; }
    .category-grid a, .quick-grid a { padding: .52rem; gap: .45rem; align-items: flex-start; }
    .tile-icon { width: 2.04rem; height: 2.04rem; }
    .tile-icon :global(svg) { width: 17px; height: 17px; }
    .tail { display: none; }
    .quick-grid strong, .category-grid strong { font-size: .85rem; }
    .quick-grid small, .category-grid small { font-size: .73rem; }
  }

  @media (width <= 355px) { .quick-grid, .category-grid { grid-template-columns: 1fr; } }
</style>
