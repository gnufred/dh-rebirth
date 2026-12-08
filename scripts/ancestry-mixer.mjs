import { readdir } from 'node:fs/promises';
import { parseFragment } from 'parse5';
import { locales } from '../src/lib/catalogue.js';
import { nodeText, writeJson } from './content-utils.mjs';

function ancestryFeatures({ id, bodyHtml }) {
  const nodes = parseFragment(bodyHtml).childNodes.filter((node) => node.tagName);
  const heading = nodes.findIndex((node) => node.attrs?.some(({ name, value }) =>
    name === 'id' && /^ancestry-features?$/u.test(value)));
  const features = [];
  for (const node of heading < 0 ? [] : nodes.slice(heading + 1)) {
    if (/^h[2-6]$/u.test(node.tagName)) break;
    const [label, ...body] = node.childNodes ?? [];
    if (node.tagName !== 'p' || label?.tagName !== 'strong') continue;
    features.push({
      title: nodeText(label).trim().replace(/\s*[:：]$/u, ''),
      text: body.map(nodeText).join('').trim().replace(/^[:：]\s*/u, ''),
    });
  }
  if (features.length !== 2 || features.some(({ title, text }) => !title || !text)) {
    throw new Error(`The ancestry mixer expected two ordered features for ${id}`);
  }
  return features;
}

export async function writeAncestryMixer(generated, details) {
  const files = await readdir('static/art/mixed').catch((error) => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  const portraits = files.filter((file) => /^[\w-]+--[\w-]+\.webp$/u.test(file)).map((file) => file.slice(0, -5)).sort();
  const ancestries = Object.fromEntries(locales.map((locale) => {
    const compareTitles = new Intl.Collator(locale).compare;
    const roster = Object.values(details[locale]).filter(({ kind }) => kind === 'ancestry')
      .sort((a, b) => compareTitles(a.title, b.title))
      .map((record) => ({
        id: record.id.replace(/^ancestry--/u, ''),
        title: record.title,
        otherTitle: record.otherTitle,
        art: record.art,
        bodyLanguage: record.bodyLanguage,
        features: ancestryFeatures(record),
      }));
    return [locale, roster];
  }));
  await writeJson(`${generated}/ancestry-mixer.json`, { ancestries, portraits });
}
