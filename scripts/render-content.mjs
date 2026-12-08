import { marked } from 'marked';
import { parseFragment, serialize } from 'parse5';
import { browseUrl, normalizeText } from '../src/lib/catalogue.js';

const allowed = new Set(['p', 'br', 'a', 'strong', 'em', 'code', 'pre', 's', 'ul', 'ol', 'li', 'blockquote',
  'table', 'thead', 'tbody', 'tr', 'th', 'td', 'div', 'hr', 'h2', 'h3', 'h4', 'h5', 'h6', 'img']);
const discarded = new Set(['script', 'style', 'iframe', 'object', 'button', 'form', 'embed', 'svg', 'math']);
const heading = /^h[2-6]$/u;
const toAnchor = (name) => normalizeText(name).replaceAll(' ', '-');

export function lookupFactory(records) {
  const paths = new Map();
  const names = new Map();
  for (const record of records) {
    if (record.file) {
      paths.set(record.file.normalize('NFC').toLowerCase(), record);
      const basename = record.file.split('/').at(-1).normalize('NFC').toLowerCase();
      names.set(basename, names.has(basename) ? null : record);
    }
  }
  const ids = new Map(records.map((record) => [record.id, record]));
  return (key) => {
    const name = key.normalize('NFC').toLowerCase();
    return ids.get(key) ?? paths.get(name) ?? names.get(name);
  };
}

const sourceTargets = {
  'Sources and License': ['resources', 'resource--sources'],
  'Reference/Rules': ['rules'],
  'Reference/Character Options': ['characters'],
  'Reference/Domains & Cards': ['domains'],
  'Reference/Equipment & Loot': ['equipment'],
  'Reference/Encounters': ['bestiary'],
};

export function rewriteWiki(markdown, record, locale, find, audit) {
  const related = new Set(record.related ?? []);
  const body = markdown.replace(/(!?)\[\[([^\]]+)\]\]/gu, (original, embedded, body) => {
    const [targetPart, label] = body.replaceAll('\\|', '|').split('|', 2);
    const [target, section] = targetPart.split('#', 2);
    const linked = target ? find(target) : null;
    const title = label ?? (section || (locale === 'fr' && linked?.title) || target.split('/').at(-1));
    if (!target && section) return `[${title}](#${toAnchor(section)})`;
    if (linked) {
      if (linked.id !== record.id) related.add(linked.id);
      return `[${title}](${browseUrl(locale, linked.category, { entry: linked.id }, section ? toAnchor(section) : '')})`;
    }
    const known = sourceTargets[target];
    if (known) return `[${title}](${browseUrl(locale, known[0], { entry: known[1] })})`;
    if (!embedded && target.startsWith('Entries/')) audit.add(`${record.id}: ${target}`);
    return title;
  });
  return { body, related };
}

const text = (node) => node.nodeName === '#text' ? node.value : (node.childNodes ?? []).map(text).join('');

export function readingNodes(tree) {
  return tree.childNodes.map((node) => {
    if (node.nodeName === '#text') return node.value;
    const attributes = node.attrs.length ? Object.fromEntries(node.attrs.map(({ name, value }) => [name, value])) : null;
    return node.childNodes.length ? [node.tagName, attributes, readingNodes(node)] : [node.tagName, attributes];
  });
}

function safeLink(value) {
  return /^https:\/\//iu.test(value) || /^\/(?!\/)/u.test(value) || /^#[a-z0-9]/iu.test(value);
}

function safeAttributes(tag, attributes) {
  return attributes.filter(({ name, value }) => {
    if (name === 'href' && tag === 'a') return safeLink(value);
    if (name === 'src' && tag === 'img') return value.startsWith('/art/');
    if (name === 'alt' && tag === 'img') return true;
    if (name === 'start' && tag === 'ol') return /^\d+$/u.test(value);
    if (['colspan', 'rowspan'].includes(name) && ['td', 'th'].includes(tag)) return /^[1-9]\d?$/u.test(value);
    return false;
  });
}

function clean(node) {
  if (!node.childNodes) return;
  node.childNodes = node.childNodes.flatMap((child) => {
    if (child.nodeName === '#comment' || discarded.has(child.tagName)) return [];
    if (child.nodeName === '#text') return [child];
    clean(child);
    if (!allowed.has(child.tagName)) return child.childNodes ?? [];
    child.attrs = safeAttributes(child.tagName, child.attrs ?? []);
    if (child.tagName === 'img' && !child.attrs.some(({ name }) => name === 'src')) return [];
    if (child.tagName === 'a' && child.attrs.some(({ name, value }) => name === 'href' && value.startsWith('https://'))) {
      child.attrs.push({ name: 'target', value: '_blank' }, { name: 'rel', value: 'noreferrer' });
    }
    return [child];
  });
}

function groupFeatures(tree, locale) {
  const nodes = tree.childNodes;
  const start = nodes.findIndex((node) => node.tagName === 'h2' && normalizeText(text(node)) .match(/^(features|aptitudes)$/u));
  if (start < 0) return;
  const end = nodes.findIndex((node, index) => index > start && node.tagName === 'h2');
  const section = nodes.slice(start + 1, end === -1 ? nodes.length : end);
  const chunks = [];
  for (const node of section) {
    if (node.tagName === 'h3') chunks.push([]);
    if (chunks.length) chunks.at(-1).push(node);
    else if (node.nodeName !== '#text' || node.value.trim()) return;
  }
  if (chunks.length < 2) return;
  const groupOf = (nodes) => text(nodes.find((node) => node.tagName === 'p') ?? {}).split(':', 1).map(normalizeText).map((value) => ({ passive: 'passive', passif: 'passive', action: 'action', reaction: 'reaction' })[value])[0];
  const groupNames = locale === 'fr' ? { passive: 'Passives', action: 'Actions', reaction: 'Réactions' } : { passive: 'Passives', action: 'Actions', reaction: 'Reactions' };
  const ordered = [];
  const grouped = chunks.map((chunk) => [groupOf(chunk), chunk]);
  if (grouped.some(([type]) => !type)) return;
  for (const key of ['passive', 'action', 'reaction']) {
    const matches = grouped.filter(([type]) => type === key);
    if (!matches.length) continue;
    const separator = parseFragment(`<div class="feature-kind">${groupNames[key]}</div>`).childNodes[0];
    ordered.push(separator, ...matches.flatMap(([, chunk]) => chunk));
  }
  nodes.splice(start + 1, section.length, ...ordered);
}

function localizedLinkTitle(node, find, frenchTitle) {
  if (node.tagName !== 'a' || node.childNodes.length !== 1 || node.childNodes[0].nodeName !== '#text') return;
  const href = node.attrs.find(({ name }) => name === 'href')?.value;
  const id = href?.match(/^\/fr\/[^?#]+\?entry=([a-z0-9_-]+)$/u)?.[1];
  if (!id) return;
  const entry = find(id);
  if (entry?.title && normalizeText(node.childNodes[0].value) === normalizeText(entry.title)) return frenchTitle(id);
}

function annotateTree(tree, translate, localizedSource, canonical, find, frenchTitle) {
  const counts = new Map();
  const sections = [];
  const visit = (node) => {
    if (node.attrs?.some(({ name, value }) => name === 'class' && value === 'feature-kind')) return;
    const title = heading.test(node.tagName ?? '') ? text(node) : '';
    if (title) {
      const base = toAnchor(title) || 'section';
      const count = counts.get(base) ?? 0;
      counts.set(base, count + 1);
      const anchor = canonical?.[sections.length]?.anchor ?? (count ? `${base}-${count + 1}` : base);
      node.attrs.push({ name: 'id', value: anchor });
      sections.push({ anchor, en: title, label: localizedSource ? title : translate(title) });
    }
    const linkTitle = frenchTitle && localizedLinkTitle(node, find, frenchTitle);
    if (linkTitle) {
      node.childNodes[0].value = linkTitle;
      return;
    }
    if (node.nodeName === '#text') {
      const source = node.value.trim();
      if (source && !localizedSource) node.value = node.value.replace(source, () => translate(source));
    }
    (node.childNodes ?? []).forEach(visit);
  };
  visit(tree);
  return sections;
}

const domainCardFacts = /^(?:Level|Niveau) (?<level>\d+) · [^·]+ · [^·]+ · (?:Recall Cost|Coût de rappel)\s*:\s*(?<recall>\d+)$/iu;
const domainCardRelatedHeadings = new Set(['related entries', 'entrees associees', 'entrees connexes']);

function trimDomainCard(tree, meta) {
  const opening = tree.childNodes.find(({ tagName }) => tagName);
  const facts = opening?.tagName === 'p' ? text(opening).trim().match(domainCardFacts)?.groups : undefined;
  const repeatedFacts = facts && meta?.domain && meta.cardType
    && Number(facts.level) === Number(meta.level) && Number(facts.recall) === Number(meta.recallCost);

  let inRelatedSection = false;
  tree.childNodes = tree.childNodes.filter((node) => {
    if (node.tagName === 'h2') inRelatedSection = domainCardRelatedHeadings.has(normalizeText(text(node)));
    return !inRelatedSection && !(node === opening && repeatedFacts);
  });
}

function summaryOf(tree) {
  const line = tree.childNodes.filter((node) => node.tagName === 'p').map(text).find((body) => body.length > 35);
  if (!line) return '';
  const limit = 154;
  if (line.length <= limit) return line;
  return `${line.slice(0, limit).replace(/\s+\S*$/u, '')}…`;
}

export function renderEntry(record, locale, find, translate, audit, canonical, frenchTitle) {
  const localizedSource = locale === 'fr' && Boolean(record.bodyFr);
  const { body, related } = rewriteWiki(localizedSource ? record.bodyFr : record.body, record, locale, find, audit);
  const tree = parseFragment(marked.parse(body, { gfm: true }));
  clean(tree);
  if (record.kind === 'domain-card') trimDomainCard(tree, record.meta);
  if (record.kind === 'adversary') groupFeatures(tree, locale);
  const sections = annotateTree(tree, translate, localizedSource, localizedSource ? canonical : undefined, find, frenchTitle);
  return { bodyHtml: serialize(tree), sections, related, summary: summaryOf(tree), text: text(tree).replace(/\s+/gu, ' ').trim() };
}
