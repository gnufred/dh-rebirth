import { browseUrl, categoryInfo } from './catalogue.js';
import { guideLabel, guideUrl } from './guide.js';
import { libraryLabel, libraryUrl } from './library.js';
import { kindLabel } from './entry-labels.js';

export function searchDestination(row, locale) {
  if (row.category === 'guide') return guideUrl(locale, row.topic, row.anchor);
  if (row.category === 'library') return libraryUrl(locale, row.book, row.chapter, row.libraryTopic);
  return browseUrl(locale, row.category, { entry: row.entry }, row.anchor);
}

export function searchResultLabel(row, locale) {
  const section = searchSection(row.category, locale);
  const french = locale === 'fr';
  const title = french ? row.fr : row.en;
  const parent = french ? row.parentFr : row.parentEn;
  const kind = row.entry && !row.anchor ? kindLabel(row.kind, locale) : '';
  return {
    title,
    description: [section?.label, parent, kind].filter(Boolean).join(' · '),
    icon: section?.icon ?? 'search',
  };
}

function searchSection(category, locale) {
  if (category === 'guide') return { icon: 'book', label: guideLabel(locale) };
  if (category === 'library') return { icon: 'library', label: libraryLabel(locale) };
  return categoryInfo(category, locale);
}
