export const libraryLabel = (locale) => locale === 'fr' ? 'Bibliothèque' : 'Library';

export function libraryUrl(locale, book = '', chapter = '', topic = '') {
  const path = [book, chapter].filter(Boolean).map(encodeURIComponent).join('/');
  return `/${locale}/library/${path ? `${path}/` : ''}${topic ? `?topic=${encodeURIComponent(topic)}` : ''}`;
}

export function bookReadingLinks(book, locale, chapterId = '') {
  const pages = [];

  function addPage(title, chapter = '', topic = '') {
    pages.push({ chapter, topic, link: { title, href: libraryUrl(locale, book.id, chapter, topic) } });
  }

  addPage(book.title);
  for (const chapter of book.chapters) {
    addPage(chapter.title, chapter.id);
    for (const topic of chapter.topics) addPage(topic.title, chapter.id, topic.id);
  }

  const links = {};
  for (const [index, page] of pages.entries()) {
    if (page.chapter !== chapterId) continue;
    links[page.topic] = { previous: pages[index - 1]?.link, next: pages[index + 1]?.link };
  }
  return links;
}

/**
 * @template {{ id: string, kind: string, sourceLabel?: string, meta?: { category?: string } }} Entry
 * @param {Entry[]} entries
 * @param {{ kinds: string[], weaponSlot?: string, include?: string[], exclude?: string[] }} collection
 */
export function libraryCollectionEntries(entries, collection) {
  return entries.filter(({ id, kind, meta }) =>
    collection.kinds.includes(kind)
    && (!collection.weaponSlot || meta?.category === collection.weaponSlot)
    && (!collection.include || collection.include.includes(id))
    && !collection.exclude?.includes(id));
}
