<script>
  import { asset, resolve } from '$app/paths';
  import { browser } from '$app/environment';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { browseUrl, requestCatalogueData } from '#lib/catalogue.js';
  import EntryDetail from '#lib/components/EntryDetail.svelte';
  import ContentLink from '#lib/components/ContentLink.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import LibraryCollection from '#lib/components/LibraryCollection.svelte';
  import { libraryLabel, libraryUrl } from '#lib/library.js';
  import { readingArrowDirection } from '#lib/shortcuts.js';

  let { data } = $props();
  const locale = $derived(data.locale);
  const book = $derived(data.book);
  const chapter = $derived(data.chapter);
  const title = $derived(chapter?.title ?? book?.title ?? libraryLabel(locale));
  const activeTopic = $derived(browser ? page.url.searchParams.get('topic') : null);
  const topic = $derived(chapter?.topics.find(({ id }) => id === activeTopic));
  const readingLinks = $derived(data.readingLinks?.[topic?.id ?? '']);
  const chapterMenu = $derived(book?.chapters ?? []);
  const detailKey = $derived(topic?.record ? `${locale}/${topic.record}` : '');
  let detail = $state.raw({ key: '', record: null, error: false });
  const record = $derived(detail.key === detailKey ? detail.record : null);
  const entryError = $derived(detail.key === detailKey && detail.error);

  const words = $derived(locale === 'fr' ? {
    shelf: 'Parcourez les règles et options du SRD 2.0 par sujet.',
    contents: 'Sommaire', chapterList: 'Chapitres du livre', openBook: 'Voir le sommaire', officialBook: 'SRD officiel',
    catalogue: 'Ouvrir la fiche',
    previous: 'Précédent', next: 'Suivant', loading: 'Chargement de la fiche…', unavailable: 'La fiche est indisponible.',
    reading: 'Navigation dans le livre', start: 'Commencer la lecture',
  } : {
    shelf: 'Browse SRD 2.0 rules and character options by topic.',
    contents: 'Contents', chapterList: 'Book chapters', openBook: 'Browse chapters', officialBook: 'Official SRD',
    catalogue: 'Open catalogue entry',
    previous: 'Previous', next: 'Next', loading: 'Loading entry…', unavailable: 'The entry is unavailable.',
    reading: 'Book navigation', start: 'Start reading',
  });

  $effect(() => {
    const key = detailKey;
    if (!key) return;
    return requestCatalogueData(asset(`/data/entry/${key}.json`), (record) => {
      detail = { key, record, error: !record };
    });
  });

  const destination = (item) => libraryUrl(locale, book.id, chapter.id, item.id);
  /** @param {KeyboardEvent} event */
  function turnPage(event) {
    const direction = readingArrowDirection(event);
    if (!direction || event.repeat) return;
    const link = direction < 0 ? readingLinks?.previous : readingLinks?.next;
    if (!link) return;
    event.preventDefault();
    void goto(resolve(link.href));
  }
</script>

<svelte:window onkeydown={turnPage} />
<svelte:head><title>{topic?.title ?? title} · DH Rebirth</title></svelte:head>

{#snippet chapterLinks(showTopics = false)}
  <ol class="chapters">
    {#each chapterMenu as item (item.id)}
      {@const active = showTopics && item.id === chapter?.id}
      <li>
        <a href={resolve(libraryUrl(locale, book.id, item.id))} aria-current={active ? (topic ? 'location' : 'page') : undefined}>
          <span>
            <strong>{item.title}</strong>
          </span>
          {#if !showTopics}<Icon name="arrow" size={15} />{/if}
        </a>
        {#if active && topic}
          <ol class="topic-nav">
            {#each chapter.topics as section (section.id)}
              <li><a href={resolve(destination(section))} aria-current={section.id === topic.id ? 'page' : undefined}>{section.title}</a></li>
            {/each}
          </ol>
        {/if}
      </li>
    {/each}
  </ol>
{/snippet}

{#snippet sourceLink(href, label)}
  <ContentLink class="source-link" {href} target="_blank">{label}<Icon name="diagonal" size={14} /></ContentLink>
{/snippet}

{#if !book}
  <header class="library-heading">
    <h1>{title}</h1>
    <p>{words.shelf}</p>
  </header>
  <ul class="shelf">
    {#each data.shelf as volume (volume.id)}
      <li class="volume">
        <img src={asset(volume.art.src)} width={volume.art.width} height={volume.art.height} alt="" decoding="async" />
        <div class="volume-copy">
          <a class="volume-link" href={resolve(libraryUrl(locale, volume.id))}>
            <strong>{volume.title}</strong>
            <span class="volume-intro">{volume.intro}</span>
            <span class="volume-action">{words.openBook}<Icon name="arrow" size={15} /></span>
          </a>
        </div>
      </li>
    {/each}
  </ul>
{:else}
  <nav class="breadcrumbs" aria-label={libraryLabel(locale)}>
    <a href={resolve(libraryUrl(locale))}>{libraryLabel(locale)}</a>
    {#if chapter}
      <a href={resolve(libraryUrl(locale, book.id))}>{book.title}</a>
    {/if}
  </nav>

  {#if !chapter}
    <header class="book-cover artwork-header">
      <img class="header-art" src={asset(book.art.src)} width={book.art.width} height={book.art.height} alt="" fetchpriority="high" />
      <div class="library-heading">
        <h1>{title}</h1>
        <p>{book.intro}</p>
        <div class="reading-links">
          {#if readingLinks?.next}
            <a class="reading-action" href={resolve(readingLinks.next.href)} rel="next" aria-keyshortcuts="ArrowRight">
              {words.start}<Icon name="arrow" size={15} />
            </a>
          {/if}
        </div>
      </div>
    </header>
    <nav class="book-contents" aria-labelledby="book-contents-title">
      <h2 id="book-contents-title">{words.contents}</h2>
      {@render chapterLinks()}
    </nav>
    <footer class="reading-links topic-links">
      {@render sourceLink(book.official, words.officialBook)}
    </footer>
  {:else}
    <div class="book-reader">
      <nav class="reader-contents" aria-label={words.chapterList}>
        <a class="book-title" href={resolve(libraryUrl(locale, book.id))}>{book.title}</a>
        {@render chapterLinks(true)}
      </nav>

      <div class="reading-pane">
        <header class="library-heading">
          <h1>{title}</h1>
        </header>

        {#if topic}
          <a class="back-to-contents" href={resolve(libraryUrl(locale, book.id, chapter.id))}>← {words.contents}</a>
          {#if record}
            <EntryDetail {record} {locale} />
          {:else if topic.collection}
            {#key topic.id}<LibraryCollection collection={topic.collection} {locale} open />{/key}
          {:else}
            <section class="topic-note" aria-busy={!entryError}>
              <h2>{topic.title}</h2>
              <p role="status">{entryError ? words.unavailable : words.loading}</p>
            </section>
          {/if}
        {:else}
          {#if chapter.topics.length}
            <nav class="chapter-topics" aria-labelledby="chapter-topics-title">
              <h2 id="chapter-topics-title">{words.contents}</h2>
              <ol>
                {#each chapter.topics as section (section.id)}
                  <li><a href={resolve(destination(section))}>
                    <strong>{section.title}</strong>
                    <Icon name="arrow" size={15} />
                  </a></li>
                {/each}
              </ol>
            </nav>
          {/if}
        {/if}

        <footer class="reading-links topic-links">
          {#if record}<a class="source-link" href={resolve(browseUrl(locale, record.category, { entry: record.id }))}>{words.catalogue}<Icon name="arrow" size={15} /></a>{/if}
          {@render sourceLink(book.official, words.officialBook)}
        </footer>

        {#if readingLinks?.previous || readingLinks?.next}
          <nav class="pager" aria-label={words.reading}>
            {#if readingLinks.previous}
              <a href={resolve(readingLinks.previous.href)} rel="prev" aria-keyshortcuts="ArrowLeft">
                <small>{words.previous}</small><strong>{readingLinks.previous.title}</strong>
              </a>
            {/if}
            {#if readingLinks.next}
              <a href={resolve(readingLinks.next.href)} rel="next" aria-keyshortcuts="ArrowRight">
                <small>{words.next}</small><strong>{readingLinks.next.title}</strong>
              </a>
            {/if}
          </nav>
        {/if}
      </div>
    </div>
  {/if}
{/if}

<style>
  h1, h2 { font-family: var(--heading-font); font-weight: 400; }
  h1 { margin: 0; font-size: var(--page-title-size); line-height: 1.02; letter-spacing: -.035em; overflow-wrap: anywhere; }
  h2 { margin: 0 0 .65rem; font-size: var(--section-title-size); line-height: 1.08; }
  .library-heading { min-width: 0; margin-bottom: var(--section-space); }
  .library-heading p { max-width: 62ch; margin: .55rem 0 0; color: var(--muted); line-height: 1.55; }
  .shelf, .chapters, .chapter-topics ol, .topic-nav { list-style: none; padding: 0; margin: 0; }
  .shelf { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 25rem), 1fr)); gap: 1.1rem; max-width: 77rem; }
  .volume, .book-cover, .reader-contents, .topic-note { min-width: 0; background: var(--surface); border: 1px solid var(--border); border-radius: .8rem; }
  .volume { display: flex; align-items: center; gap: var(--section-space); padding: var(--panel-inset); }
  .volume img { display: block; width: min(30%, 9.5rem); height: auto; flex: none; border-radius: .55rem; }
  .volume-copy { min-width: 0; }
  .volume-link { display: block; text-decoration: none; }
  .volume-link strong { font: 400 var(--section-title-size)/1.07 var(--heading-font); }
  .volume-intro { display: block; margin-top: .55rem; color: var(--muted); line-height: 1.5; font-size: .9rem; }
  .volume-action, .reading-action, .reading-links :global(.source-link) { display: inline-flex; gap: .45rem; align-items: center; color: var(--accent-strong); font-weight: 710; font-size: .85rem; text-decoration: none; }
  .volume-action { margin-top: .75rem; }
  .volume-link:hover .volume-action { text-decoration: underline; text-underline-offset: .2em; }
  .reading-action { padding: .48rem .7rem; border-radius: .4rem; background: var(--accent-soft); }
  .reading-action:hover, .reading-links :global(.source-link:hover) { text-decoration: underline; text-underline-offset: .2em; }
  .reading-links :global(.source-link svg), .volume-action :global(svg), .reading-action :global(svg) { flex-shrink: 0; }
  .breadcrumbs { display: flex; flex-wrap: wrap; gap: .45rem .7rem; margin-bottom: .85rem; color: var(--accent-strong); font-size: .84rem; font-weight: 700; }
  .breadcrumbs a { text-decoration: none; }
  .breadcrumbs a + a::before { content: '›'; padding-inline-end: .7rem; color: var(--muted); }
  .book-cover { --header-art-width: min(29%, 9.25rem); padding: var(--panel-inset); max-width: 65rem; }
  .book-cover img { border-radius: .55rem; }
  .book-cover .library-heading { margin: 0; }
  .book-contents { max-width: 65rem; margin: var(--section-space) 0 0; }
  .reading-links { display: flex; flex-wrap: wrap; align-items: baseline; gap: .6rem 1rem; margin-top: .72rem; }
  .book-reader { display: grid; grid-template-columns: minmax(12rem, 17rem) minmax(0, 1fr); gap: clamp(1rem, 2.4vw, 2.2rem); align-items: start; }
  .reader-contents { position: sticky; top: calc(var(--mast-height) + 1rem); max-height: calc(100dvh - var(--mast-height) - 2rem); overflow: auto; padding: .8rem; }
  .book-title { display: block; padding: .2rem .55rem .65rem; text-decoration: none; font: 400 1.5rem/1.1 var(--heading-font); }
  .chapters a, .chapter-topics a, .topic-nav a { display: flex; justify-content: space-between; align-items: center; gap: .55rem; border-radius: .38rem; padding: .48rem .6rem; text-decoration: none; }
  .chapters a[aria-current] { color: var(--accent-strong); background: var(--accent-soft); }
  .chapters a strong, .chapter-topics a strong { font-weight: 700; font-size: .88rem; line-height: 1.3; }
  .topic-nav { margin-inline-start: .7rem; }
  .topic-nav a { font-size: .8rem; }
  .book-contents li { border-bottom: 1px solid var(--border); }
  .chapter-topics li + li { border-top: 1px solid var(--border); }
  .chapter-topics :global(svg), .chapters :global(svg) { color: var(--accent); flex-shrink: 0; }
  .reading-pane { min-width: 0; }
  .reading-pane > .library-heading { margin-bottom: .85rem; }
  .reading-pane > .library-heading h1 { font-size: clamp(1.85rem, 3vw, 2.65rem); }
  .topic-note { padding: var(--panel-inset); }
  .topic-note p { max-width: 76ch; margin: .65rem 0; line-height: 1.65; }
  .topic-note p:last-child { margin-bottom: 0; }
  .topic-links { margin: .82rem 0 0; }
  .back-to-contents { display: inline-block; margin-bottom: .65rem; color: var(--accent-strong); font-size: .85rem; text-underline-offset: .2em; }
  .pager { display: flex; flex-wrap: wrap; gap: .75rem; margin-top: 1.3rem; }
  .pager a { flex: 1 1 12rem; min-width: 0; padding: .65rem .82rem; border: 1px solid var(--border); border-radius: .45rem; background: var(--surface); text-decoration: none; }
  .chapter-topics a, .book-contents .chapters a { min-height: 2.8rem; }
  .breadcrumbs a:hover { text-decoration: underline; text-underline-offset: .2em; }
  .chapters a:hover, .chapter-topics a:hover, .topic-nav a:hover { background: var(--muted-surface); }
  .pager a:hover { border-color: var(--strong-border); }
  .pager a strong { font-size: .86rem; }

  @media (width <= 880px) {
    .book-reader { grid-template-columns: minmax(0, 1fr); }
    .reader-contents { display: none; }
  }
</style>
