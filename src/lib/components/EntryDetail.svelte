<script>
  import { asset, resolve } from '$app/paths';
  import { page } from '$app/state';
  import { categoryArtwork } from '#lib/category-artwork.js';
  import { guideForRecord, guideUrl } from '#lib/guide.js';
  import GuideLinks from './GuideLinks.svelte';
  import ContentLink from './ContentLink.svelte';
  import ReadingContent from './ReadingContent.svelte';
  import Icon from './Icon.svelte';
  import { entryStats, kindLabel, roleLabel, sourceEditionLabel } from '#lib/entry-labels.js';
  import { readFragment, revealFragment } from '#lib/fragments.js';

  /** @typedef {string | number} Stat */
  /** @typedef {{tier?: Stat, role?: string, difficulty?: Stat, thresholds?: Stat, hp?: Stat, stress?: Stat, attackModifier?: Stat, standardAttack?: string, experience?: string, domain?: string, level?: Stat, recallCost?: Stat, cardType?: string, startingEvasion?: Stat, startingHp?: Stat, damage?: Stat, range?: Stat, trait?: Stat, score?: Stat, burden?: Stat, category?: Stat, frame?: Stat}} DetailMeta */
  /** @typedef {{thumbnail?: string, src?: string, alt?: string, width?: number, height?: number}} Art */
  /** @typedef {{label: string, url: string}} Source */
  /** @typedef {{id: string, title: string, category: string, href: string, kind?: string, tier?: Stat, role?: string, level?: number, art?: Art}} RelatedEntry */
  /** @typedef {{id: string, category: string, kind: string, title: string, otherTitle?: string, summary?: string, body?: import('./ReadingContent.svelte').ContentNode[], bodyLanguage?: string, translation?: string, sourceLabel?: string, sourceUrl?: string, sourcePage?: Stat, extraSources?: Source[], related?: RelatedEntry[], cultures?: RelatedEntry[], sceneGuides?: RelatedEntry[], meta?: DetailMeta, art?: Art}} Detail */

  /** @type {{record: Detail, locale: string}} */
  let { record, locale } = $props();

  const isFrench = $derived(locale === 'fr');
  const meta = $derived(record.meta ?? {});
  const isAdversary = $derived(record.kind === 'adversary');
  const hasPortrait = $derived(Boolean(record.art?.src));
  const placeholderArt = $derived(hasPortrait ? null : categoryArtwork(record.category));
  const guide = $derived(guideForRecord(record));

  const labels = $derived(isFrench ? {
    tier: 'Palier', role: 'Rôle', difficulty: 'Difficulté', thresholds: 'Seuils de dégâts',
    hp: 'PB', stress: 'Stress', attackModifier: 'Attaque', standardAttack: 'Attaque standard', experience: 'Expérience',
    level: 'Niveau', domain: 'Domaine', recallCost: 'Coût de rappel', cardType: 'Type', startingEvasion: 'Esquive initiale',
    startingHp: 'PB initiaux', damage: 'Dégâts', range: 'Portée', trait: 'Trait', score: 'Score', burden: 'Prise en main',
    category: 'Catégorie', frame: 'Cadre', related: 'Entrées associées', source: 'Source',
    working: 'Traduction de travail', fallback: 'Une partie du texte source est en anglais', guide: 'Lire dans le guide',
    cultures: 'Cultures', members: 'Créatures de cette famille', sceneGuides: 'Guides de scène', scenes: 'Environnements de ce guide', domainCards: 'Cartes par niveau', viewCards: 'Voir les cartes', viewCreatures: 'Voir les créatures', viewEnvironments: 'Voir les environnements'
  } : {
    tier: 'Tier', role: 'Role', difficulty: 'Difficulty', thresholds: 'Damage thresholds', hp: 'HP', stress: 'Stress',
    attackModifier: 'Attack', standardAttack: 'Standard attack', experience: 'Experience', level: 'Level', domain: 'Domain',
    recallCost: 'Recall cost', cardType: 'Type', startingEvasion: 'Starting evasion', startingHp: 'Starting HP',
    damage: 'Damage', range: 'Range', trait: 'Trait', score: 'Score', burden: 'Burden', category: 'Category',
    frame: 'Frame', related: 'Related entries', source: 'Source', working: 'Working translation',
    fallback: 'Some source text is in English', guide: 'Read in the guide', cultures: 'Cultures', members: 'Creatures in this family',
    sceneGuides: 'Scene Guides', scenes: 'Environments in this guide', domainCards: 'Cards by level', viewCards: 'View cards', viewCreatures: 'View creatures', viewEnvironments: 'View environments'
  });
  const memberships = $derived(record.cultures ?? record.sceneGuides);
  const membershipLabel = $derived(record.sceneGuides ? labels.sceneGuides : labels.cultures);
  const gallery = $derived.by(() => {
    if (record.kind === 'domain') return { kind: 'domain-card', anchor: 'cards-by-level', heading: labels.domainCards, jump: labels.viewCards };
    if (record.kind === 'culture') return { kind: 'adversary', anchor: 'creatures', heading: labels.members, jump: labels.viewCreatures };
    if (record.kind === 'scene-guide') return { kind: 'environment', anchor: 'environments', heading: labels.scenes, jump: labels.viewEnvironments };
    return null;
  });

  /** @param {RelatedEntry} link */
  function isGalleryMember({ kind, id }) {
    return gallery && (kind ?? id.split('--', 1)[0]) === gallery.kind;
  }

  const memberCards = $derived(gallery ? (record.related ?? []).filter(isGalleryMember).map((card) => {
    const rank = card.level !== undefined ? `${labels.level} ${card.level}` : card.tier !== undefined ? `${labels.tier} ${card.tier}` : undefined;
    const role = card.role ? roleLabel(card.role, locale) : undefined;
    return { ...card, tag: [rank, role].filter(Boolean).join(' · '), art: card.art ?? categoryArtwork(card.category) };
  }) : []);
  const relatedEntries = $derived(gallery ? record.related?.filter((link) => !isGalleryMember(link)) : record.related);
  const statRows = $derived(entryStats(record, locale));

  const extraSources = $derived(record.extraSources?.filter((source) => source.url !== record.sourceUrl) ?? []);
  const sourceName = $derived(record.sourceLabel ? sourceEditionLabel(record.sourceLabel, locale) : labels.source);
  const translationNotice = $derived(isFrench && (record.translation === 'fallback'
    ? labels.fallback
    : record.translation === 'working' ? labels.working : ''));

  /** @param {HTMLElement} content */
  function revealEntryFragment(content) {
    const anchor = readFragment(page.url.hash);
    if (record.body?.length || memberCards.length) return revealFragment(content, anchor);
  }
</script>

<article class={['entry', isAdversary && 'adversary']} aria-labelledby="entry-title" {@attach revealEntryFragment}>
  <div class={['entry-main', hasPortrait && 'has-portrait']}>
    {#if record.art?.src}
      <img class="portrait" src={asset(record.art.src)} alt={record.art.alt ?? ''} width={record.art.width}
        height={record.art.height} decoding="async" loading="lazy" />
    {/if}
    <div class="entry-copy">
      <header class="entry-heading">
        <div class="entry-title-row">
          {#if placeholderArt}
            <img class="entry-placeholder" src={placeholderArt.thumbnail} alt=""
              width={placeholderArt.width} height={placeholderArt.height} decoding="async" />
          {/if}
          <div class="entry-title-copy">
            <div class="entry-context">
              {#if meta.tier !== undefined}
                <span>{labels.tier} {meta.tier}</span>
              {/if}
              <span>{meta.role ? roleLabel(meta.role, locale) : kindLabel(record.kind, locale)}</span>
            </div>
            <h2 id="entry-title">{record.title}</h2>
          </div>
        </div>
        {#if isFrench && record.otherTitle && record.otherTitle !== record.title}
          <p class="alternate" lang="en">{record.otherTitle}</p>
        {/if}
        {#if translationNotice}<p class="translation">{translationNotice}</p>{/if}

        {#if memberships?.length}
          <div class="group-memberships">
            <span>{membershipLabel}</span>
            <ul aria-label={membershipLabel}>
              {#each memberships as group (group.id)}
                <li><a href={resolve(group.href)}>{group.title}</a></li>
              {/each}
            </ul>
          </div>
        {/if}

        {#if statRows.length}
          <dl class="stat-grid">
            {#each statRows as { field, value } (field)}
              <div class={['stat', field === 'thresholds' && 'thresholds']}>
                <dt>{labels[field]}</dt>
                <dd>{value}</dd>
              </div>
            {/each}
          </dl>
        {/if}
        {#if meta.standardAttack || meta.experience}
          <dl class="combat-details" lang={record.bodyLanguage || locale}>
            {#if meta.standardAttack}
              <div><dt lang={locale}>{labels.standardAttack}</dt><dd>{meta.standardAttack}</dd></div>
            {/if}
            {#if meta.experience}
              <div><dt lang={locale}>{labels.experience}</dt><dd>{meta.experience}</dd></div>
            {/if}
          </dl>
        {/if}
        {#if guide}
          <a class="entry-guide" href={resolve(guideUrl(locale, guide.topic, guide.anchor))}>
            <Icon name="book" size={16} />{labels.guide}<Icon name="arrow" size={14} />
          </a>
        {/if}
      </header>

      {#if record.body?.length}
        <div class="reading" lang={record.bodyLanguage || locale}>
          <ReadingContent nodes={record.body} />
        </div>
      {/if}
      {#if gallery && memberCards.length}
        <a class="entry-guide" href={`#${gallery.anchor}`}>{gallery.jump} ({memberCards.length}) <span aria-hidden="true">↓</span></a>
      {/if}
    </div>
  </div>

  {#if gallery && memberCards.length}
    <section class="related member-gallery" id={gallery.anchor} aria-labelledby={`${gallery.anchor}-heading`}>
      <h3 id={`${gallery.anchor}-heading`}>{gallery.heading}</h3>
      <GuideLinks links={memberCards} --guide-tile-width="10.75rem" />
    </section>
  {/if}

  {#if relatedEntries?.length}
    <section class="related" aria-label={labels.related}>
      <h3>{labels.related}</h3>
      <ul>
        {#each relatedEntries as relation (relation.id)}
          <li>
            <a href={resolve(relation.href)}>
              {relation.title}
              {#if relation.tier !== undefined && relation.role}
                <small class="related-meta">{labels.tier} {relation.tier} · {roleLabel(relation.role, locale)}</small>
              {/if}
              <span aria-hidden="true">↗</span>
            </a>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  {#if record.sourceUrl || extraSources.length}
    <footer class="entry-sources" aria-label={labels.source}>
      {#if record.sourceUrl}
        <ContentLink href={record.sourceUrl} target="_blank">
          {sourceName}{#if record.sourcePage}<span> · p. {record.sourcePage}</span>{/if} <span aria-hidden="true">↗</span>
        </ContentLink>
      {/if}
      {#each extraSources as source (source.url)}
        <ContentLink href={source.url} target="_blank">{source.label} <span aria-hidden="true">↗</span></ContentLink>
      {/each}
    </footer>
  {/if}
</article>

<style>
  .entry {
    --entry-inset: clamp(.85rem, 2.6%, 1.45rem);

    min-width: 0;
    border: 1px solid var(--border, #ded3c6);
    border-radius: 0.9rem;
    color: var(--text, #29231d);
    background: var(--surface, #fffaf3);
    container: entry / inline-size;
  }

  .entry-main.has-portrait {
    display: grid;
    grid-template-columns: minmax(0, min(46%, 27rem, 44svh)) minmax(0, 1fr);
    gap: var(--section-space);
    align-items: start;
    padding: var(--entry-inset);
  }

  .entry-heading {
    padding: var(--entry-inset);
    border-bottom: 1px solid var(--border, #ded3c6);
  }

  .has-portrait .entry-heading { padding: 0; border: 0; }
  .entry-title-row:has(.entry-placeholder) { display: flex; align-items: center; gap: .75rem; }
  .entry-title-copy { min-width: 0; }
  .entry-placeholder { flex: 0 0 auto; width: clamp(2.4rem, 9cqi, 4rem); height: auto; border-radius: .35rem; }
  .entry-copy, .stat, .combat-details div { min-width: 0; }
  .entry-context { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.8rem; color: var(--muted, #6c5a50); }
  .entry-context, .translation { font-size: 0.79rem; font-weight: 650; }
  .entry-context > span + span::before { content: '·'; margin-right: 0.8rem; }
  .translation, .alternate { color: var(--muted, #6c5a50); }
  h2, h3, .reading :global(h2), .reading :global(h3), .reading :global(h4) { font-family: var(--heading-font, Georgia, serif); }
  h2 { margin: 0.32rem 0 0; font-size: clamp(1.75rem, 5.2cqi, 2.75rem); line-height: 1.03; font-weight: 600; overflow-wrap: anywhere; }
  .alternate { margin: 0.38rem 0 0; font-size: 0.84rem; }
  .group-memberships { display: flex; flex-wrap: wrap; align-items: baseline; gap: .28rem .55rem; margin-top: .65rem; color: var(--muted); font-size: .79rem; }
  .group-memberships ul { display: flex; flex-wrap: wrap; gap: .3rem .6rem; list-style: none; margin: 0; padding: 0; }
  .group-memberships a { color: var(--accent-strong); text-underline-offset: .17em; }
  .translation { margin: 0.45rem 0 0; font-weight: 500; }
  .entry-guide { display: inline-flex; align-items: center; gap: .5rem; margin-top: .9rem; color: var(--accent-strong); font-size: .86rem; font-weight: 720; text-decoration: none; }
  .entry-guide:hover { text-decoration: underline; text-underline-offset: .2em; }

  .portrait {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 0.55rem;
    background: var(--muted-surface, #f1e9de);
  }

  .stat-grid { display: flex; flex-wrap: wrap; gap: 0.46rem; margin: .82rem 0 0; }
  .stat { display: grid; align-content: start; gap: 0.16rem; padding: 0.56rem 0.67rem; border: 1px solid var(--border, #ded3c6); border-radius: 0.42rem; background: var(--muted-surface, #f7eee2); }
  .adversary .stat { flex: 1 1 4.1rem; }
  .adversary .stat.thresholds { flex-basis: 7rem; }
  .stat dt, .combat-details dt { font-size: 0.72rem; color: var(--muted, #6c5a50); line-height: 1.25; }
  .stat dd, .combat-details dd { margin: 0; font-weight: 650; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
  .combat-details { display: flex; flex-wrap: wrap; gap: 0.6rem 1.25rem; margin: .75rem 0 0; }
  .combat-details dd { margin-top: 0.18rem; font-size: 0.88rem; }
  .adversary .stat dd { font-size: 1.12rem; }

  .reading { padding: var(--entry-inset); overflow-wrap: anywhere; line-height: 1.69; }
  .has-portrait .reading { padding: 0; margin-top: .8rem; }
  .reading :global(p), .reading :global(li), .reading :global(blockquote) { max-width: 74ch; }
  .reading :global(p), .reading :global(ul), .reading :global(ol), .reading :global(blockquote) { margin-top: 0; margin-bottom: 0.82em; }
  .reading :global(hr) { border: 0; border-top: 1px solid var(--border, #ded3c6); margin: 1.35rem 0; }
  .reading :global(h2), .reading :global(h3), .reading :global(h4) { margin: 1.05em 0 0.37em; line-height: 1.15; }
  .reading :global(h2) { border-bottom: 1px solid var(--border, #ded3c6); padding-bottom: 0.32em; font-size: 1.65rem; }
  .reading :global(h3) { font-size: 1.37rem; }
  .reading :global(h4) { font-size: 1.19rem; }
  .reading :global([id]) { scroll-margin-top: calc(var(--topbar-height, 4rem) + 1.2rem); }
  .reading :global(a) { color: var(--accent, #88462f); text-underline-offset: 0.2em; }
  .reading :global(ul), .reading :global(ol) { padding-inline-start: 1.4em; }
  .reading :global(li + li) { margin-top: 0.3em; }
  .reading :global(li::marker) { color: var(--accent, #88462f); }
  .reading :global(blockquote) { padding-inline-start: 1rem; border-inline-start: 2px solid var(--border, #ded3c6); color: var(--muted, #6c5a50); }
  .reading :global(table) { display: block; width: max-content; max-width: 100%; overflow: auto; border-collapse: collapse; margin-block: 0.9rem; font-variant-numeric: tabular-nums; }
  .reading :global(th), .reading :global(td) { padding: 0.48rem 0.65rem; border: 1px solid var(--border, #ded3c6); text-align: start; }
  .reading :global(th) { background: var(--muted-surface, #f7eee2); }
  .reading :global(img) { max-width: 100%; height: auto; }
  .reading > :global(:first-child) { margin-top: 0; }
  .reading > :global(:last-child) { margin-bottom: 0; }
  .reading :global(.feature-kind) { display: flex; align-items: center; gap: 0.7rem; margin-top: 1.15rem; color: var(--accent, #88462f); font-size: 0.79rem; font-weight: 650; }
  .reading :global(.feature-kind)::after { content: ''; flex: 1; border-top: 1px solid var(--border, #ded3c6); }
  .reading :global(.feature-kind + h3) { margin-top: 0.42rem; }
  .adversary .reading :global(h3 + p > strong:first-child) { color: var(--accent, #88462f); }

  .related { padding: 1rem var(--entry-inset) 1.2rem; border-top: 1px solid var(--border, #ded3c6); }
  .member-gallery { scroll-margin-top: calc(var(--topbar-height, 4rem) + 1.2rem); }
  .related h3 { margin: 0 0 0.5rem; font-size: 1.2rem; }
  .related ul { display: flex; flex-wrap: wrap; gap: 0.42rem; list-style: none; margin: 0; padding: 0; }
  .related a { display: inline-flex; gap: 0.45rem; align-items: baseline; padding: 0.32rem 0.58rem; border: 1px solid var(--border, #ded3c6); border-radius: 0.3rem; text-decoration: none; font-size: 0.86rem; }
  .related a:hover, .related a:focus-visible { background: var(--accent-soft, #f1e0cf); }
  .related a span { color: var(--muted, #6c5a50); }
  .related-meta { color: var(--muted); white-space: nowrap; }
  .entry-sources { display: flex; align-items: center; gap: 0.45rem 1.25rem; flex-wrap: wrap; padding: 0.86rem var(--entry-inset); border-top: 1px solid var(--border, #ded3c6); color: var(--muted, #6c5a50); font-size: 0.81rem; }
  .entry-sources :global(a) { color: inherit; text-underline-offset: 0.18em; }
  .entry-sources :global(a:hover) { color: var(--accent, #88462f); }

  @container entry (max-width: 42rem) {
    .entry-main.has-portrait { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); }
  }

  @container entry (max-width: 32rem) {
    .entry-main.has-portrait { grid-template-columns: minmax(0, min(27%, 7.5rem)) minmax(0, 1fr); gap: .75rem; }
    .has-portrait .entry-copy { display: contents; }
    .has-portrait .entry-copy > :not(.entry-heading) { grid-column: 1 / -1; margin-top: 0; }
  }
</style>
