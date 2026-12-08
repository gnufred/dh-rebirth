export const locales = ['en', 'fr'];

// Paths are locale-neutral so translations, incoming links, and browser history share an ID.
export const categoryGroups = {
  reference: [
    { id: 'rules', icon: 'book', en: ['Play Rules', 'Rolls, consequences, movement, rests, and advancement.'], fr: ['Règles de jeu', 'Jets, conséquences, déplacements, repos et progression.'] },
    { id: 'characters', icon: 'person', en: ['Character Options', 'Classes, subclasses, ancestries, communities, and transformations.'], fr: ['Options de personnage', 'Classes, sous-classes, ascendances, communautés et transformations.'] },
    { id: 'domains', icon: 'cards', en: ['Domains & Cards', 'Find a domain or the next card for your loadout.'], fr: ['Domaines et cartes', 'Trouvez un domaine ou la prochaine carte de votre main.'] },
    { id: 'equipment', icon: 'sword', en: ['Equipment & Loot', 'Weapons, armor, consumables, and rewards.'], fr: ['Équipement et butin', 'Armes, armures, consommables et récompenses.'] },
  ],
  adversaries: [
    { id: 'bestiary', icon: 'paw', en: ['Bestiary', 'Adversaries by tier and role, with stat blocks ready for play.'], fr: ['Bestiaire', 'Adversaires par palier et rôle, avec leurs fiches de jeu.'] },
    { id: 'environments', icon: 'mountain', en: ['Environments', 'Scenes, hazards, and locations with environment stat blocks.'], fr: ['Environnements', 'Scènes, dangers et lieux avec leurs fiches d’environnement.'] },
  ],
  table: [
    { id: 'gm', icon: 'eye', en: ['GM Reference', 'GM moves, Fear, pacing, and encounter building.'], fr: ['Référence MJ', 'Actions de la MJ, Peur, rythme et préparation des rencontres.'] },
  ],
  resources: [
    { id: 'resources', icon: 'map', en: ['Sheets & Maps', 'Official sheets and maps, source credits, and licenses.'], fr: ['Fiches et cartes', 'Fiches et cartes officielles, sources et licences.'] },
  ],
};

export const categories = Object.values(categoryGroups).flat();
export const referenceCategories = categoryGroups.reference;

export const quickReferences = [
  { id: 'rule--action-roll-overview', category: 'rules', icon: 'dice', en: ['Action rolls', 'Resolve rolls and assign the spotlight.'], fr: ['Jets d’action', 'Résolvez le jet et attribuez les projecteurs.'] },
  { id: 'rule--hit-points-damage-thresholds', category: 'rules', icon: 'shield', en: ['Damage thresholds', 'Check damage, armor, and Hit Points.'], fr: ['Seuils de dégâts', 'Vérifiez les dégâts, l’armure et les Points de Blessure.'] },
  { id: 'rule--downtime', category: 'rules', icon: 'moon', en: ['Downtime & rests', 'Find what you can do between scenes.'], fr: ['Pauses et repos', 'Retrouvez ce que vous pouvez faire entre deux scènes.'] },
  { id: 'rule--building-balanced-encounters', category: 'gm', icon: 'eye', en: ['Encounter building', 'Plan an encounter for your table.'], fr: ['Préparer une rencontre', 'Construisez une rencontre pour votre table.'] },
];

export const emptyWeaponFilters = { weaponSlot: '', trait: '' };
export const emptyBrowse = { entry: '', query: '', tier: '', role: '', domain: '', kind: '', level: '', ...emptyWeaponFilters };
const urlKeys = { entry: 'entry', query: 'q', tier: 'tier', role: 'role', domain: 'domain', kind: 'kind', level: 'level', weaponSlot: 'weaponSlot', trait: 'trait' };

export function categoryInfo(id, locale) {
  const category = categories.find((item) => item.id === id);
  if (!category) return undefined;
  const [label, description] = category[locale];
  return { id, label, description, icon: category.icon };
}

export function normalizeText(value) {
  return String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function browseFields(category, kind) {
  const fields = Object.entries(urlKeys);
  return category === 'equipment' && kind === 'weapon'
    ? fields
    : fields.filter(([field]) => !(field in emptyWeaponFilters));
}

export function readBrowse(searchParams, category) {
  const entries = browseFields(category, searchParams.get(urlKeys.kind));
  return { ...emptyBrowse, ...Object.fromEntries(entries.map(([field, key]) => [field, searchParams.get(key) ?? ''])) };
}

export function activeBrowseUrl(page) {
  return page.shallow?.url ?? page.url;
}

export function requestCatalogueData(url, publish) {
  const controller = new AbortController();
  void fetch(url, { signal: controller.signal, cache: 'no-cache' }).then((response) => {
    if (!response.ok) throw new Error('Local catalogue response unavailable');
    return response.json();
  }).then((value) => {
    if (!controller.signal.aborted) publish(value);
  }).catch(() => {
    if (!controller.signal.aborted) publish(null);
  });
  return () => controller.abort();
}

export function browseUrl(locale, category, fields = {}, anchor = '') {
  const search = new URLSearchParams();
  for (const [field, key] of browseFields(category, fields.kind)) {
    if (fields[field]) search.set(key, fields[field]);
  }
  return `/${locale}/${category ? `${category}/` : ''}${search.size ? `?${search}` : ''}${anchor ? `#${encodeURIComponent(anchor)}` : ''}`;
}

export function otherLocale(locale) {
  return locale === 'fr' ? 'en' : 'fr';
}

export function preferredLocale() {
  const stored = localStorage.getItem('dh-rebirth-locale');
  return locales.includes(stored) ? stored : navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export function rememberLocale(locale) {
  localStorage.setItem('dh-rebirth-locale', locale);
  document.documentElement.lang = locale;
}
