const kindLabels = {
  adversary: ['Adversary', 'Adversaire'],
  ancestry: ['Ancestry', 'Ascendance'],
  armor: ['Armor', 'Armure'],
  beastform: ['Beastform', 'Forme bestiale'],
  class: ['Class', 'Classe'],
  community: ['Community', 'Communauté'],
  consumable: ['Consumable', 'Consommable'],
  culture: ['Culture', 'Culture'],
  domain: ['Domain', 'Domaine'],
  'domain-card': ['Domain card', 'Carte de domaine'],
  environment: ['Environment', 'Environnement'],
  equipment: ['Equipment', 'Équipement'],
  loot: ['Loot', 'Butin'],
  map: ['Map', 'Carte'],
  resource: ['Resource', 'Ressource'],
  rule: ['Rule', 'Règle'],
  'scene-guide': ['Scene guide', 'Guide de scène'],
  sheet: ['Sheet', 'Fiche'],
  subclass: ['Subclass', 'Sous-classe'],
  transformation: ['Transformation', 'Transformation'],
  weapon: ['Weapon', 'Arme']
};

const roleLabels = {
  bruiser: ['Bruiser', 'Brute'],
  horde: ['Horde', 'Horde'],
  leader: ['Leader', 'Chef'],
  minion: ['Minion', 'Sbire'],
  ranged: ['Ranged', 'À distance'],
  skulk: ['Skulk', 'Furtif'],
  social: ['Social', 'Social'],
  solo: ['Solo', 'Solitaire'],
  standard: ['Standard', 'Standard'],
  support: ['Support', 'Soutien'],
  traversal: ['Traversal', 'Traversée'],
  exploration: ['Exploration', 'Exploration'],
  event: ['Event', 'Événement']
};

const domainLabels = {
  arcana: ['Arcana', 'Arcane'], blade: ['Blade', 'Lame'],
  bone: ['Bone', 'Os'], codex: ['Codex', 'Codex'], dread: ['Dread', 'Effroi'],
  grace: ['Grace', 'Grâce'], midnight: ['Midnight', 'Minuit'], sage: ['Sage', 'Sagesse'],
  splendor: ['Splendor', 'Splendeur'], valor: ['Valor', 'Vaillance']
};

const cardTypes = { ability: ['Ability', 'Aptitude'], grimoire: ['Grimoire', 'Grimoire'], spell: ['Spell', 'Sort'] };
const weaponSlots = { primary: ['Primary', 'Principale'], secondary: ['Secondary', 'Secondaire'] };
const traitsFr = { Strength: 'Force', Agility: 'Agilité', Finesse: 'Finesse', Instinct: 'Instinct', Presence: 'Présence', Knowledge: 'Savoir' };
/** @type {Record<string, Record<string, string>>} */
const statValuesFr = {
  trait: traitsFr,
  range: { 'Melee': 'Mêlée', 'Very Close': 'Très courte portée', 'Close': 'Courte portée', 'Far': 'Longue portée', 'Very Far': 'Très longue portée' },
  burden: { 'One-Handed': 'À une main', 'Two-Handed': 'À deux mains' },
  thresholds: { None: 'Aucun' }
};

/** @param {string} value @param {Record<string, string[]>} labels @param {string} lang */
function displayLabel(value, labels, lang) {
  const translated = labels[value.toLowerCase()];
  return translated?.[lang === 'fr' ? 1 : 0]
    ?? value.replace(/[-_]/g, ' ').replace(/^\p{L}/u, (letter) => letter.toLocaleUpperCase(lang));
}

/** @param {string} value @param {string} lang */
export const kindLabel = (value, lang) => displayLabel(value, kindLabels, lang);
/** @param {string} value @param {string} lang */
export const roleLabel = (value, lang) => displayLabel(value, roleLabels, lang);
/** @param {string} value @param {string} lang */
export const domainLabel = (value, lang) => displayLabel(value, domainLabels, lang);
/** @param {string} value @param {string} lang */
export const traitLabel = (value, lang) => lang === 'fr' ? traitsFr[value] ?? value : value;
/** @param {string} value @param {string} lang */
export const weaponSlotLabel = (value, lang) => displayLabel(value, weaponSlots, lang);
/** @param {string} value @param {string} lang */
export const cardTypeLabel = (value, lang) => displayLabel(value, cardTypes, lang);

const sourceNamesFr = { Core: 'Livre de base', 'Hope & Fear': 'Espoir et Peur' };

/** @param {string} source @param {string} locale */
export function sourceEditionLabel(source, locale) {
  return locale === 'fr' ? sourceNamesFr[source] ?? source : source;
}


const combatStats = {
  adversary: ['difficulty', 'thresholds', 'hp', 'stress', 'attackModifier'],
};
const otherStats = [
  'difficulty', 'level', 'domain', 'recallCost', 'cardType', 'startingEvasion', 'startingHp',
  'damage', 'range', 'trait', 'thresholds', 'score', 'burden', 'category', 'frame',
];

export function entryStats(record, locale) {
  const meta = record.meta ?? {};
  const fields = combatStats[record.kind] ?? otherStats;
  const rows = [];
  for (const field of fields) {
    const value = meta[field];
    if (value === undefined || value === null || value === '') continue;
    rows.push({ field, value: statLabel(field, value, locale) });
  }
  return rows;
}

function statLabel(field, value, locale) {
  const text = value.toString();
  if (field === 'domain') return domainLabel(text, locale);
  if (field === 'cardType') return cardTypeLabel(text, locale);
  if (field === 'category' && Object.hasOwn(weaponSlots, text)) return weaponSlotLabel(text, locale);
  if (field === 'attackModifier' && /^\d+$/.test(text)) return `+${value}`;
  if (locale === 'fr') return statValuesFr[field]?.[text] ?? value;
  return value;
}
