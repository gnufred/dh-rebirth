import MiniSearch from 'minisearch';
import { normalizeText } from './catalogue.js';
import { rankedResultIds, searchResultLimit, titleMatches } from './search-titles.js';

export const indexOptions = {
  fields: ['en', 'fr', 'aliases', 'bodyEn', 'bodyFr'],
  storeFields: [],
  tokenize: (value) => normalizeText(value).split(' ').filter(Boolean),
  processTerm: (term) => term,
};

export function buildIndex(documents) {
  const search = new MiniSearch(indexOptions);
  search.addAll(documents);
  return search;
}

const lookupOptions = {
  boost: { en: 4, fr: 4, aliases: 3, bodyEn: 0.3, bodyFr: 0.3 },
  combineWith: 'AND',
};

function fullTextResults(search, query) {
  const exact = search.search(query, lookupOptions);
  if (exact.length >= 8) return exact;
  const terms = query.split(' ');
  const last = terms.at(-1);
  const expanded = search.search(query, {
    ...lookupOptions,
    prefix: (term) => term === last && term.length >= 3,
    fuzzy: (term) => exact.length === 0 && term.length >= 5 ? (terms.length === 1 ? 0.2 : 1) : false,
  });
  return [...exact, ...expanded];
}

export function prepareFind(metadata, serialized) {
  const search = serialized ? MiniSearch.loadJSON(JSON.stringify(serialized), indexOptions) : null;
  return (rawQuery) => {
    const query = normalizeText(rawQuery);
    if (!query) return [];
    const direct = titleMatches(metadata, query);
    if (search && direct.size < searchResultLimit) {
      const hits = fullTextResults(search, query);
      for (const hit of hits.slice(0, 40)) {
        if (!direct.has(hit.id)) direct.set(hit.id, { id: hit.id, score: Math.min(140, hit.score) });
      }
    }
    return rankedResultIds(direct);
  };
}
