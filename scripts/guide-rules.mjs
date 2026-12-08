import { parseFragment } from 'parse5';
import { normalizeText } from '../src/lib/catalogue.js';
import { expansionClasses } from '../content/library/volumes.mjs';
import { localized } from './content-utils.mjs';
import { readingNodes } from './render-content.mjs';

export function chapterEdition(record) {
  const expansion = record.id === 'domain--dread' || record.meta.domain === 'dread'
    || expansionClasses.includes(record.kind === 'class' ? record.id.slice('class--'.length) : record.meta.class);
  return expansion ? 'Hope & Fear' : 'Core';
}

export function citation(record) {
  const volume = 'SRD 2.0';
  return { title: record.sourcePage ? `${volume} · p. ${record.sourcePage}` : volume, href: record.sourceUrl };
}

export function recordSources(record, locale) {
  const base = citation(record);
  return [base, ...record.extraSources.filter(({ url }) => url !== base.href).map(({ label, url }) => ({
    title: label === 'Daggerheart.com' ? localized(['Publisher PDF', 'PDF de l’éditeur'], locale) : label,
    href: url,
  }))];
}

const nodeText = (node) => node.value ?? (node.childNodes ?? []).map(nodeText).join('');
const attr = (node, name) => node.attrs?.find((item) => item.name === name);
const redundantGroups = new Set(['related-entries', 'beastforms-by-tier', 'subclasses']);

// Reuse the sanitized entry text while giving each guide heading its own anchor.
export function guideBody(record, removeIntro = false) {
  const tree = parseFragment(record.bodyHtml);
  let firstParagraph = true;
  let skipGroup = false;
  tree.childNodes = tree.childNodes.filter((node) => {
    if (node.tagName === 'h2') {
      skipGroup = redundantGroups.has(attr(node, 'id')?.value);
      firstParagraph = false;
    }
    if (skipGroup) return false;
    if (record.kind === 'subclass' && node.tagName === 'p'
      && /^(spellcast trait|trait d incantation)\b/u.test(normalizeText(nodeText(node)))) return false;
    if (node.tagName !== 'p' || !firstParagraph) return true;
    firstParagraph = false;
    return !removeIntro;
  });

  const anchors = new Map();
  const links = [];
  function visit(node) {
    const id = attr(node, 'id');
    if (id) {
      const current = `${record.id}-${id.value}`;
      anchors.set(`#${id.value}`, `#${current}`);
      id.value = current;
    }
    const href = attr(node, 'href');
    if (href?.value.startsWith('#')) links.push(href);
    if (/^h[2-5]$/u.test(node.tagName ?? '')) {
      node.tagName = `h${Number(node.tagName[1]) + 1}`;
      node.nodeName = node.tagName;
    }
    node.childNodes?.forEach(visit);
  }
  tree.childNodes.forEach(visit);
  for (const link of links) link.value = anchors.get(link.value) ?? link.value;
  return readingNodes(tree);
}
