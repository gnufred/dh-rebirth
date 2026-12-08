import { parseFragment } from 'parse5';
import { locales, normalizeText } from '../src/lib/catalogue.js';
import { nodeText, writeJson } from './content-utils.mjs';

const playerKinds = ['class', 'subclass', 'ancestry', 'community', 'transformation', 'domain-card'];
const potions = ['consumable--minor-health-potion', 'consumable--minor-stamina-potion'];
const classItemLabels = new Set(['class items', 'objets de classe', 'elements de la classe']);

function isBuildCard({ id, kind, meta }) {
  return playerKinds.includes(kind) || potions.includes(id) || Number(meta.tier) === 1
    && (['armor', 'weapon'].includes(kind) || meta.category === 'combat-wheelchair');
}

function classItems(entry) {
  const paragraph = parseFragment(entry.bodyHtml).childNodes.find(({ tagName, childNodes }) =>
    tagName === 'p' && childNodes[0]?.tagName === 'strong'
    && classItemLabels.has(normalizeText(nodeText(childNodes[0]))));
  if (!paragraph) return [];
  return paragraph.childNodes.slice(1).map(nodeText).join('').trim()
    .replace(/[.]$/u, '').split(/ (?:or|ou) /u);
}

function subclassFeatures(entry) {
  const groups = {};
  let stage;
  for (const node of parseFragment(entry.bodyHtml).childNodes) {
    if (/^h[2-6]$/u.test(node.tagName ?? '')) {
      const id = node.attrs?.find(({ name }) => name === 'id')?.value ?? '';
      stage = id.match(/^(foundation|specialization|mastery)(?:-features?)?$/u)?.[1];
    }
    const label = node.childNodes?.[0];
    if (stage && node.tagName === 'p' && label?.tagName === 'strong') {
      (groups[stage] ??= []).push(nodeText(label).replace(/\s*[:：.]$/u, ''));
    }
  }
  return groups;
}

function localizedItems(entry, canonical) {
  const names = classItems(entry);
  return classItems(canonical).map((id, index) => ({ id, name: names[index] ?? id }));
}

export async function writeCharacterBuilder(generated, details) {
  const builder = Object.fromEntries(locales.map((locale) => {
    const compare = new Intl.Collator(locale, { numeric: true }).compare;
    const cards = Object.values(details[locale]).filter(isBuildCard).map((entry) => {
      const { id, kind, category, title, otherTitle, aliases, summary, art, sourceLabel } = entry;
      return {
        id, kind, category, title, otherTitle, aliases, summary, art, sourceLabel,
        // Use the canonical rules metadata in both languages.
        meta: details.en[id].meta,
        ...(kind === 'class' ? { classItems: localizedItems(entry, details.en[id]) } : {}),
        ...(kind === 'subclass' ? { features: subclassFeatures(entry) } : {}),
      };
    }).sort((a, b) => compare(a.title, b.title));
    return [locale, cards];
  }));
  await writeJson(`${generated}/character-builder.json`, builder);
}
