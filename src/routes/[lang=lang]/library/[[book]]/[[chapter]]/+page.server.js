import { error } from '@sveltejs/kit';
import library from '#lib/generated/library.json';
import { bookReadingLinks } from '#lib/library.js';

export function entries() {
  return Object.entries(library).flatMap(([lang, books]) => [
    { lang },
    ...books.flatMap((book) => [
      { lang, book: book.id },
      ...book.chapters.map(({ id }) => ({ lang, book: book.id, chapter: id })),
    ]),
  ]);
}

export function load({ params }) {
  const { lang, book, chapter } = params;
  const books = library[lang];
  if (!book) return { shelf: books.map(({ chapters, ...cover }) => cover) };
  const volume = books.find(({ id }) => id === book);
  if (!volume) error(404, lang === 'fr' ? 'Livre indisponible.' : 'Book unavailable.');
  const current = chapter ? volume.chapters.find(({ id }) => id === chapter) : null;
  if (chapter && !current) error(404, lang === 'fr' ? 'Chapitre indisponible.' : 'Chapter unavailable.');
  return {
    book: { ...volume, chapters: volume.chapters.map(({ topics, ...heading }) => heading) },
    chapter: current,
    readingLinks: bookReadingLinks(volume, lang, chapter),
  };
}
