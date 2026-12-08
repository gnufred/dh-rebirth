import { readFile } from 'node:fs/promises';
import { error } from '@sveltejs/kit';
import { locales } from '#lib/catalogue.js';
import topics from '#lib/generated/guide-index.json';

const knownTopics = new Set(topics);

export const prerender = true;

export function entries() {
  return locales.flatMap((lang) => topics.map((topic) => topic === 'home' ? { lang } : { lang, topic }));
}

export async function load({ params }) {
  const { lang, topic = 'home' } = params;
  if (!knownTopics.has(topic)) error(404, lang === 'fr' ? 'Ce sujet est indisponible.' : 'This guide topic is unavailable.');

  const content = await readFile(`src/lib/generated/guides/${lang}/${topic}.json`, 'utf8');
  return { guide: JSON.parse(content) };
}
