import { volumes } from '../content/library/volumes.mjs';
import { publisherLinks } from '../content/guide/sources.mjs';
import { locales } from '../src/lib/catalogue.js';
import { forLocale, writeJson } from './content-utils.mjs';

export async function writeLibrary(directory, details, artwork, addSearch) {
  const books = Object.fromEntries(locales.map((locale) => {
    const t = forLocale(locale);
    const localized = volumes.map(({ cover, chapters, ...book }) => ({
      ...book,
      title: t(book.title),
      intro: t(book.intro),
      official: publisherLinks.srd.href,
      art: artwork.get(cover),
      chapters: chapters.map(({ id, title, records = [], collections = [] }) => ({
        id, title: t(title),
        topics: [
          ...records.map((record) => {
            const entry = details[locale][record];
            if (!entry) throw new Error('Missing library entry ' + record);
            return { id: record, title: entry.title, record };
          }),
          ...collections.map(({ id, title, ...collection }) => ({ id, title: t(title), collection })),
        ],
      })),
    }));
    return [locale, localized];
  }));

  for (const { id, title: [en, fr], intro: [bodyEn, bodyFr] } of volumes) {
    addSearch({ id: 'library--' + id, en, fr, aliases: '', bodyEn, bodyFr }, { category: 'library', book: id, kind: 'library' });
  }
  await writeJson(directory + '/library.json', books);
}
