import { emptyWeaponFilters, normalizeText } from './catalogue.js';
import { domainLabel, kindLabel, roleLabel, traitLabel, weaponSlotLabel } from './entry-labels.js';

export const filterKeys = /** @type {const} */ (['kind', 'tier', 'role', 'domain', 'level', 'weaponSlot', 'trait']);

export function browseWords(locale) {
  return locale === 'fr' ? {
    filter: 'Rechercher dans cette rubrique', example: 'Filtrer les entrées…', entries: ['entrée', 'entrées'], tier: 'Palier', role: 'Rôle',
    domain: 'Domaine', kind: 'Type', all: 'Tous', clear: 'Effacer les filtres',
    weaponSlot: 'Type d’arme', trait: 'Trait',
    noMatches: 'Aucun résultat pour ces filtres.', loading: 'Chargement de l’entrée…',
    loadingIndex: 'Chargement des entrées…', gallery: 'Résultats', backToCards: 'Retour aux cartes',
    back: 'Retour aux résultats', level: 'Niveau', missing: 'Cette entrée est indisponible.',
    bestiary: {
      kind: 'culture', memberKind: 'adversary', label: 'Cultures', unit: ['culture', 'cultures'], memberUnit: ['adversaire', 'adversaires'],
      browse: 'Parcourir les adversaires', example: 'Adversaire ou culture…',
      intro: 'Découvrez les familles du bestiaire à travers leurs liens, leurs habitats et leurs histoires.',
    },
    environments: {
      kind: 'scene-guide', memberKind: 'environment', label: 'Guides de scène', unit: ['guide de scène', 'guides de scène'], memberUnit: ['environnement', 'environnements'],
      browse: 'Parcourir les environnements', example: 'Environnement ou guide de scène…',
      intro: 'Choisissez ce que la scène doit mettre en jeu, puis trouvez les environnements qui s’y prêtent.',
    },
    browseTypes: 'Parcourir par type', allTypes: 'Tous les types'
  } : {
    filter: 'Search this category', example: 'Filter entries…',
    entries: ['entry', 'entries'], tier: 'Tier', role: 'Role', domain: 'Domain', kind: 'Type',
    weaponSlot: 'Weapon type', trait: 'Trait',
    all: 'All', clear: 'Clear filters', noMatches: 'No entries match these filters.',
    loading: 'Loading entry…', loadingIndex: 'Loading entries…', gallery: 'Matching entries', backToCards: 'Back to cards',
    back: 'Back to results', level: 'Level', missing: 'This entry is unavailable.',
    bestiary: {
      kind: 'culture', memberKind: 'adversary', label: 'Cultures', unit: ['culture', 'cultures'], memberUnit: ['creature', 'creatures'],
      browse: 'Browse adversaries', example: 'Adversary or culture…',
      intro: 'Meet the families of the Bestiary through their relationships, habitats, and stories.',
    },
    environments: {
      kind: 'scene-guide', memberKind: 'environment', label: 'Scene Guides', unit: ['scene guide', 'scene guides'], memberUnit: ['environment', 'environments'],
      browse: 'Browse environments', example: 'Environment or scene guide…',
      intro: 'Choose what you want the scene to do, then find environments that can do it.',
    },
    browseTypes: 'Browse by type', allTypes: 'All types'
  };
}

function facetValue(key, item) {
  if (key === 'kind') return item[key];
  if (key in emptyWeaponFilters && item.kind !== 'weapon') return '';
  if (key === 'weaponSlot') return String(item.meta?.category ?? '');
  return String(item.meta?.[key] ?? '');
}

function facetLabel(key, value, locale, words, grouped) {
  if (key === 'role') return roleLabel(value, locale);
  if (key === 'domain') return domainLabel(value, locale);
  if (key === 'kind') return grouped?.kind === value ? grouped.label : kindLabel(value, locale);
  if (key === 'trait') return traitLabel(value, locale);
  if (key === 'weaponSlot') return weaponSlotLabel(value, locale);
  return `${words[key]} ${value}`;
}

export function browseFacets(items, filters, locale, words, grouped, category) {
  const compareLabels = new Intl.Collator(locale, { numeric: true }).compare;
  const facets = [];
  for (const key of filterKeys) {
    const weaponOnly = key in emptyWeaponFilters;
    if (weaponOnly && category !== 'equipment') continue;
    const values = new Set(items.map((item) => facetValue(key, item)).filter(Boolean));
    const choices = [...values].map((value) => ({ value, label: facetLabel(key, value, locale, words, grouped) }))
      .sort((a, b) => compareLabels(a.label, b.label));
    if (weaponOnly || choices.length > 1 || filters[key]) {
      facets.push({ key, choices, disabled: weaponOnly && filters.kind !== 'weapon' });
    }
  }
  return facets;
}

export function browseTypeCards(types, items, allLabel) {
  const thumbnails = new Map();
  for (const { kind, art } of items) {
    if (art?.thumbnail && !thumbnails.has(kind)) thumbnails.set(kind, art.thumbnail);
  }
  return [
    { value: '', label: allLabel, thumbnail: undefined },
    ...types.map(({ value, label }) => ({ value, label, thumbnail: thumbnails.get(value) })),
  ];
}

export function indexBrowseEntries(items) {
  return items.map((item) => ({
    item,
    text: normalizeText([item.title, item.otherTitle, ...(item.aliases ?? []), item.summary].filter(Boolean).join(' ')),
  }));
}

export function matchBrowseEntries(rows, filters) {
  const words = normalizeText(filters.query).split(' ').filter(Boolean);
  const selectedFacets = filterKeys.filter((key) => filters[key]);
  const matches = [];
  for (const { item, text } of rows) {
    if (selectedFacets.every((key) => facetValue(key, item) === filters[key]) && words.every((word) => text.includes(word))) {
      matches.push(item);
    }
  }
  return matches;
}

export function summarizeBrowseResults(matches, grouped, format, entries) {
  const countLabel = (count, unit) => `${format(count)} ${unit[count === 1 ? 0 : 1]}`;
  if (!grouped) return countLabel(matches.length, entries);
  const members = matches.filter(({ kind }) => kind === grouped.memberKind).length;
  const guides = matches.filter(({ kind }) => kind === grouped.kind).length;
  if (!members && !guides) return countLabel(matches.length, entries);

  const other = matches.length - members - guides;
  return [
    members ? countLabel(members, grouped.memberUnit) : '',
    guides ? countLabel(guides, grouped.unit) : '',
    other ? countLabel(other, entries) : '',
  ].filter(Boolean).join(' · ');
}
