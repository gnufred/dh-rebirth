import { readdir, unlink } from 'node:fs/promises';
import { parseFragment } from 'parse5';
import { categories, locales } from '../src/lib/catalogue.js';
import { nodeText, writeJson } from './content-utils.mjs';
import { readingNodes } from './render-content.mjs';

const summaryFields = ['id', 'category', 'kind', 'title', 'otherTitle', 'summary', 'aliases', 'meta', 'art', 'sourceLabel'];
const unranked = Number.MAX_SAFE_INTEGER;
const writeBatchSize = 96;

function numericRank(value) {
  const rank = Number(String(value ?? '').trim() || unranked);
  return Number.isFinite(rank) ? rank : unranked;
}

const tierRank = ({ meta }) => numericRank(meta?.tier);
const domainCardRank = ({ kind, meta }) => kind === 'domain-card' ? numericRank(meta?.level) : unranked;

function sortEntries(list, category, compareTitles) {
  if (category === 'domains') {
    return list.sort((a, b) => domainCardRank(a) - domainCardRank(b) || compareTitles(a.title, b.title));
  }

  const tiers = new Set(list.map(tierRank));
  tiers.delete(unranked);
  return list.sort((a, b) => {
    const priority = tiers.size > 1 ? tierRank(a) - tierRank(b) : 0;
    return priority || compareTitles(a.title, b.title);
  });
}

export async function writeEncounterCatalogue(generated, details) {
  const catalogue = Object.fromEntries(locales.map((locale) => {
    const compareTitles = new Intl.Collator(locale, { numeric: true }).compare;
    const cards = Object.values(details[locale]).filter(({ kind }) => kind === 'adversary' || kind === 'environment');
    const entries = sortEntries(cards, 'encounters', compareTitles).map((card) => {
      const front = Object.fromEntries(summaryFields.map((field) => [field, card[field]]));
      // These paragraphs are already localized and sanitized by the catalogue importer.
      const nodes = parseFragment(card.bodyHtml).childNodes;
      const heading = nodes.findIndex(({ tagName }) => tagName === 'h2');
      const intro = heading === -1 ? nodes : nodes.slice(0, heading);
      const paragraphs = intro.filter(({ tagName }) => tagName === 'p');
      const overview = paragraphs.slice(1).map((paragraph) => {
        const [first, ...rest] = paragraph.childNodes;
        return first?.tagName === 'strong'
          ? { label: nodeText(first).replace(/[:：]\s*$/u, '').trim(), text: rest.map(nodeText).join('').trim() }
          : { label: '', text: nodeText(paragraph).trim() };
      });
      return { ...front, overview };
    });
    return [locale, entries];
  }));
  await writeJson(`${generated}/encounter-manager.json`, catalogue);
}

export async function writeCatalogueEntries(records, details) {
  for (const locale of locales) {
    const compareTitles = new Intl.Collator(locale, { numeric: true }).compare;
    for (const category of categories) {
      const list = records.filter((record) => record.category === category.id).map(({ id }) => details[locale][id]);
      sortEntries(list, category.id, compareTitles);
      await writeJson(`static/data/${locale}-${category.id}.json`, list.map((record) => Object.fromEntries(summaryFields.map((key) => [key, record[key]]))));
    }
    const directory = `static/data/entry/${locale}`;
    const files = Object.values(details[locale]);
    for (let start = 0; start < files.length; start += writeBatchSize) {
      await Promise.all(files.slice(start, start + writeBatchSize).map(({ bodyHtml, ...record }) =>
        writeJson(`${directory}/${record.id}.json`, { ...record, body: readingNodes(parseFragment(bodyHtml)) })));
    }
    const current = new Set(files.map(({ id }) => `${id}.json`));
    const stale = (await readdir(directory, { withFileTypes: true }))
      .filter((file) => file.isFile() && file.name.endsWith('.json') && !current.has(file.name));
    await Promise.all(stale.map(({ name }) => unlink(`${directory}/${name}`)));
  }
}
