import { writeFile } from 'node:fs/promises';

export function writeJson(file, value) {
  return writeFile(file, JSON.stringify(value));
}

export function localized(pair, locale) {
  return pair?.[locale === 'fr' ? 1 : 0];
}

export function forLocale(locale) {
  return (pair) => localized(pair, locale);
}

export function nodeText(node) {
  return node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(nodeText).join('');
}
