<script>
  import { asset, resolve } from '$app/paths';
  import { browser } from '$app/environment';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import CommandPalette from '#lib/components/CommandPalette.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import { activeBrowseUrl, browseUrl, categoryGroups, rememberLocale } from '#lib/catalogue.js';
  import { builderTitle, builderUrl } from '#lib/character-builder/text.js';
  import { encounterTitle, encounterUrl } from '#lib/encounter-manager/text.js';
  import { guideLabel, guideUrl } from '#lib/guide.js';
  import { libraryLabel, libraryUrl } from '#lib/library.js';
  import { shortcutsTitle, shortcutsUrl } from '#lib/shortcuts.js';

  let { data, children } = $props();
  let search = $state();
  const locale = $derived(data.locale);
  const fr = $derived(locale === 'fr');
  const category = $derived(page.params.category || '');
  const inGuide = $derived(page.route.id === '/[lang=lang]/guide/[[topic]]');
  const inLibrary = $derived(page.route.id === '/[lang=lang]/library/[[book]]/[[chapter]]');
  const guideTopic = $derived(inGuide ? page.params.topic : undefined);
  const inClassGuide = $derived(guideTopic === 'classes' || Boolean(guideTopic?.startsWith('class--')));
  const inLearnGuide = $derived(inGuide && !inClassGuide);
  const onDashboard = $derived(page.route.id === '/[lang=lang]');
  const onShortcuts = $derived(page.route.id === '/[lang=lang]/keyboard-shortcuts');
  const inAncestryMixer = $derived(page.route.id === '/[lang=lang]/tools/mix-ancestries');
  const inCharacterBuilder = $derived(page.route.id === '/[lang=lang]/tools/character-builder');
  const inEncounterManager = $derived(page.route.id === '/[lang=lang]/tools/encounter-manager');
  const mixerHref = (language) => `/${language}/tools/mix-ancestries/`;
  const home = $derived(fr ? 'Tableau de bord' : 'Dashboard');
  const labels = $derived(fr ? {
    index: 'Index du guide', main: 'Référence', adversaries: 'Adversaires', table: 'À la table', resources: 'Ressources', source: 'Sources et crédits',
    classGuide: 'Guide des classes',
    tools: 'Outils', mixAncestries: 'Mélanger les ascendances',
    tagline: 'Guide de jeu', local: 'SRD 2.0', search: 'Rechercher dans le guide…', language: 'Langue', skip: 'Aller au contenu',
  } : {
    index: 'Reference index', main: 'Reference', adversaries: 'Adversaries', table: 'At the table', resources: 'Resources', source: 'Sources & credits',
    classGuide: 'Class Guide',
    tools: 'Tools', mixAncestries: 'Mix Ancestries',
    tagline: 'Tabletop reference', local: 'SRD 2.0', search: 'Search the reference…', language: 'Language', skip: 'Skip to content',
  });
  const navGroups = $derived([
    { label: labels.main, items: categoryGroups.reference },
    { label: labels.adversaries, items: categoryGroups.adversaries },
    { label: labels.table, items: categoryGroups.table },
    { label: labels.resources, items: categoryGroups.resources, shortcuts: true },
  ]);
  const switchHref = (language) => {
    if (inGuide) return guideUrl(language, page.params.topic) + (browser ? page.url.hash : '');
    if (inLibrary) return libraryUrl(language, page.params.book, page.params.chapter) + (browser ? page.url.search + page.url.hash : '');
    if (onShortcuts) return shortcutsUrl(language);
    if (inAncestryMixer) return mixerHref(language);
    if (inCharacterBuilder) return builderUrl(language) + (browser ? page.url.hash : '');
    if (inEncounterManager) return encounterUrl(language);
    const active = browser ? activeBrowseUrl(page) : null;
    return `${browseUrl(language, category)}${active ? active.search + active.hash : ''}`;
  };
  $effect(() => {
    rememberLocale(locale);
    document.documentElement.lang = locale;
  });

  function handleShortcuts(event) {
    if (event.defaultPrevented || event.isComposing || event.altKey || !(event.ctrlKey || event.metaKey)) return;
    if (event.key.toLowerCase() === 'k') {
      event.preventDefault();
      search?.open();
    } else if (event.key === '/' && !event.target?.closest?.('dialog')) {
      event.preventDefault();
      if (!event.repeat && !onShortcuts) void goto(resolve(shortcutsUrl(locale)));
    }
  }
</script>

<svelte:window onkeydown={handleShortcuts} />
<a class="skip" href="#reading">{labels.skip}</a>

<div class="app-shell">
  <aside class="sidebar">
    <a class="brand" href={resolve(browseUrl(locale))}>
      <img src={asset('/mark.svg')} alt="" width="39" height="39" />
      <span><strong>DH Rebirth</strong><small>{labels.tagline}</small></span>
    </a>
    <nav class="index" aria-label={labels.index}>
      <a class={['nav-link', { current: onDashboard }]} aria-current={onDashboard ? 'page' : undefined} href={resolve(browseUrl(locale))}><Icon name="home" size={17} />{home}</a>
      <a class={['nav-link learn-link', { current: inLearnGuide }]} aria-current={inLearnGuide ? guideTopic ? 'location' : 'page' : undefined} href={resolve(guideUrl(locale))}>
        <Icon name="book" size={17} />{guideLabel(locale)}
      </a>
      <a class={['nav-link', { current: inLibrary }]} aria-current={inLibrary ? page.params.book ? 'location' : 'page' : undefined} href={resolve(libraryUrl(locale))}>
        <Icon name="library" size={17} />{libraryLabel(locale)}
      </a>
      <section>
        <h2 class="eyebrow">{labels.tools}</h2>
        <a class={['nav-link', { current: inCharacterBuilder }]} aria-current={inCharacterBuilder ? 'page' : undefined} href={resolve(builderUrl(locale))}>
          <Icon name="person" size={17} />{builderTitle(locale)}
        </a>
        <a class={['nav-link', { current: inEncounterManager }]} aria-current={inEncounterManager ? 'page' : undefined} href={resolve(encounterUrl(locale))}>
          <Icon name="dice" size={17} />{encounterTitle(locale)}
        </a>
        <a class={['nav-link', { current: inAncestryMixer }]} aria-current={inAncestryMixer ? 'page' : undefined} href={resolve(mixerHref(locale))}>
          <Icon name="star" size={17} />{labels.mixAncestries}
        </a>
      </section>
      {#each navGroups as group (group.label)}
        <section>
          <h2 class="eyebrow">{group.label}</h2>
          {#each group.items as item (item.id)}
            <a class={['nav-link', { current: category === item.id }]} aria-current={category === item.id ? 'page' : undefined} href={resolve(browseUrl(locale, item.id))}>
              <Icon name={item.icon} size={17} />{item[locale][0]}
            </a>
            {#if item.id === 'characters'}
              <a class={['nav-link class-guide-link', { current: inClassGuide }]} aria-current={inClassGuide ? guideTopic === 'classes' ? 'page' : 'location' : undefined} href={resolve(guideUrl(locale, 'classes'))}>
                <Icon name="book" size={17} />{labels.classGuide}
              </a>
            {/if}
          {/each}
          {#if group.shortcuts}
            <a class={['nav-link', { current: onShortcuts }]} href={resolve(shortcutsUrl(locale))}
              aria-current={onShortcuts ? 'page' : undefined} aria-keyshortcuts="Control+/ Meta+/">
              <Icon name="keyboard" size={17} />{shortcutsTitle[locale]}
            </a>
          {/if}
        </section>
      {/each}
    </nav>
    <div class="sidebar-end">
      <span><i></i>{labels.local}</span>
      <a href={resolve(browseUrl(locale, 'resources', { entry: 'resource--sources' }))}>{labels.source} <Icon name="diagonal" size={12} /></a>
    </div>
  </aside>

  <div class="application">
    <div class="masthead">
      <button class="search-trigger" type="button" onclick={() => search?.open()} aria-keyshortcuts="Control+K Meta+K">
        <Icon name="search" size={18} /><span>{labels.search}</span><kbd class="keyboard">Ctrl K</kbd>
      </button>
      <nav class="languages" aria-label={labels.language}>
        <Icon name="globe" size={16} />
        <a href={resolve(switchHref('en'))} title="English" lang="en" aria-current={!fr ? 'true' : undefined} data-sveltekit-reset="false">EN</a>
        <a href={resolve(switchHref('fr'))} title="Français" lang="fr" aria-current={fr ? 'true' : undefined} data-sveltekit-reset="false">FR</a>
      </nav>
    </div>
    <main id="reading" class={['reading', { 'library-reading': inLibrary }]} tabindex="-1">{@render children()}</main>
  </div>
</div>
<CommandPalette bind:this={search} {locale} />

<style>
  .skip { position: fixed; top: .7rem; left: .7rem; z-index: 20; padding: .7rem 1rem; border-radius: 7px; background: var(--surface); transform: translateY(-160%); }
  .skip:focus { transform: translateY(0); }
  .app-shell { display: grid; grid-template-columns: var(--sidebar-width) minmax(0, 1fr); min-height: 100dvh; }
  .sidebar { display: flex; flex-direction: column; position: sticky; top: 0; height: 100dvh; min-width: 0; background: var(--sidebar); border-right: 1px solid var(--border); z-index: 5; }
  .brand { display: flex; align-items: center; gap: .75rem; min-height: var(--brand-height); padding: .66rem 1.36rem; text-decoration: none; }
  .brand img { flex: 0 0 auto; }
  .brand strong { display: block; font-family: var(--heading-font); font-size: 1.78rem; font-weight: 400; line-height: .96; letter-spacing: -.025em; }
  .brand small { display: block; margin-top: .33rem; color: var(--muted); font-size: .68rem; font-weight: 650; letter-spacing: .045em; }
  .index { flex: 1; overflow: auto; padding: .45rem .76rem; scrollbar-width: thin; }
  .index section { margin: .72rem 0 0; }
  .index h2 { margin: 0 .58rem .42rem; color: var(--faint); }
  .nav-link { min-height: 41px; display: flex; align-items: center; gap: .68rem; padding: .48rem .59rem; margin-block: .07rem; border-radius: 7px; text-decoration: none; font-size: .9rem; font-weight: 600; }
  .nav-link :global(svg) { flex-shrink: 0; color: var(--faint); }
  .nav-link:hover { background: var(--muted-surface); }
  .nav-link.current { color: var(--accent-strong); background: var(--accent-soft); font-weight: 760; box-shadow: inset 2px 0 var(--accent); }
  .nav-link.current :global(svg) { color: var(--accent); }
  .class-guide-link { margin-inline-start: 1.15rem; }
  .learn-link { color: var(--accent-strong); font-weight: 740; }
  .learn-link :global(svg) { color: var(--accent); }
  .sidebar-end { display: grid; gap: .72rem; color: var(--muted); margin: 1rem .95rem 1.4rem; border-top: 1px solid var(--border); padding: .9rem .35rem 0; font-size: .75rem; }
  .sidebar-end span, .sidebar-end a { display: flex; align-items: center; gap: .45rem; }
  .sidebar-end i { width: .43rem; height: .43rem; border-radius: 50%; background: var(--forest); }
  .sidebar-end a { text-decoration: none; }
  .application { min-width: 0; }
  .masthead { display: flex; align-items: center; gap: 1rem; justify-content: space-between; min-height: var(--mast-height); padding: .2rem var(--page-gutter); border-bottom: 1px solid var(--border); position: sticky; top: 0; background: color-mix(in srgb, var(--page) 94%, transparent); backdrop-filter: blur(12px); z-index: 4; }
  .search-trigger { display: flex; align-items: center; gap: .64rem; border: 1px solid var(--border); background: var(--surface); padding: .28rem .6rem .28rem .74rem; border-radius: 8px; width: min(100%, 35rem); min-width: 0; color: var(--muted); text-align: left; min-height: 38px; }
  .search-trigger:hover { border-color: var(--strong-border); color: var(--text); }
  .search-trigger span { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .languages { display: flex; align-items: center; gap: .22rem; color: var(--muted); white-space: nowrap; }
  .languages :global(svg) { margin: 0 .34rem; }
  .languages a { text-decoration: none; padding: .48rem .53rem; font-size: .73rem; border-radius: 6px; font-weight: 770; letter-spacing: .05em; }
  .sidebar-end a:hover { color: var(--accent); }
  .languages a:hover { background: var(--muted-surface); }
  .languages a[aria-current] { background: var(--accent-soft); color: var(--accent-strong); }
  .reading { min-width: 0; width: 100%; max-width: 1960px; margin-inline: auto; padding: var(--page-top) var(--page-gutter) 2rem; }
  .reading.library-reading { padding-block-start: clamp(.8rem, 1.25vw, 1.25rem); }

  @media (width <= 900px) { .brand { padding-inline: .85rem; } .sidebar-end { margin-bottom: .95rem; } }

  @media (width <= 680px) {
    .app-shell { display: block; }
    .sidebar { position: relative; height: auto; width: 100%; border-right: none; border-bottom: 1px solid var(--border); }
    .brand { min-height: 53px; padding: .65rem 1rem .38rem; }
    .brand img { width: 31px; height: 31px; }
    .brand strong { font-size: 1.43rem; }
    .brand small, .sidebar-end, .index h2 { display: none; }
    .index { display: flex; align-items: center; padding: .15rem .65rem .52rem; overflow-x: auto; white-space: nowrap; }
    .index section { display: contents; }
    .nav-link { min-height: 37px; font-size: .82rem; padding: .35rem .55rem; gap: .38rem; }
    .class-guide-link { margin-inline-start: 0; }
    .masthead { padding-inline: .78rem; }
    .search-trigger .keyboard, .languages :global(svg) { display: none; }
    .search-trigger, .languages a { min-height: 44px; }
    .languages a { display: grid; place-items: center; min-width: 44px; }
  }
</style>
