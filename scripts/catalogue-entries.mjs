import { browseUrl, locales, normalizeText } from '../src/lib/catalogue.js';
import { lookupFactory, renderEntry } from './render-content.mjs';

const translatedMeta = new Set(['standardAttack', 'experience', 'difficultyRule']);
const galleryMemberKinds = new Map([
  ['domain', 'domain-card'], ['culture', 'adversary'], ['scene-guide', 'environment'],
]);

function localizeMeta(record, translate) {
  const values = Object.entries(record.meta ?? {});
  return Object.fromEntries(values.map(([key, value]) => [
    key, typeof value === 'string' && translatedMeta.has(key) ? translate(value) : value,
  ]));
}

function relatedEntries(record, linkedIds, domainRecords, domainCards) {
  if (record.kind === 'domain-card') return new Set();
  const related = new Set([...linkedIds, ...(record.related ?? [])]);
  if (record.kind === 'class' && record.meta.domains) {
    for (const domain of domainRecords) {
      if (record.meta.domains.includes(normalizeText(domain.title))) related.add(domain.id);
    }
  }
  if (record.kind === 'domain') {
    const domain = record.meta.domain ?? normalizeText(record.title);
    for (const card of domainCards) {
      if (normalizeText(card.meta.domain) === domain) related.add(card.id);
    }
  }
  return related;
}

export function assembleCatalogue(records, { localization, validArt, memberships, addEntry }) {
  const find = lookupFactory(records);
  const unresolved = new Set();
  const domainRecords = records.filter(({ kind }) => kind === 'domain');
  const domainCards = records.filter(({ kind }) => kind === 'domain-card');
  const titles = new Map(records.map((record) => [record.id, { en: record.title, fr: localization.titleInFrench(record) }]));
  const frenchTitle = (id) => titles.get(id)?.fr;
  const compareTitles = Object.fromEntries(locales.map((locale) => [locale, new Intl.Collator(locale, { numeric: true }).compare]));
  const entryLinks = (ids, locale, parentKind) => {
    const memberKind = galleryMemberKinds.get(parentKind);
    const links = [...ids].map(find).filter(Boolean).map(({ id, category, kind, meta }) => {
      const isMember = kind === memberKind;
      const domainCard = isMember && kind === 'domain-card';
      const filters = domainCard ? { entry: id, kind, domain: meta.domain } : { entry: id };
      return {
        id, category, title: titles.get(id)[locale], href: browseUrl(locale, category, filters),
        ...(isMember ? { kind, art: validArt.get(id) } : {}),
        ...(isMember && !domainCard ? { tier: meta.tier } : {}),
        ...(isMember && kind === 'environment' ? { role: meta.role } : {}),
        ...(domainCard ? { level: meta.level } : {}),
      };
    });
    if (!memberKind) return links;
    const rank = ({ level, tier }) => Number(level ?? tier ?? Infinity);
    const otherLinks = links.filter(({ kind }) => kind !== memberKind);
    const cards = links.filter(({ kind }) => kind === memberKind);
    cards.sort((a, b) => rank(a) - rank(b) || compareTitles[locale](a.title, b.title));
    return [...otherLinks, ...cards];
  };
  const details = { en: {}, fr: {} };

  for (const record of records) {
    const translate = localization.translator(record.id);
    const en = renderEntry(record, 'en', find, (phrase) => phrase, unresolved);
    const render = { en, fr: renderEntry(record, 'fr', find, translate, unresolved, en.sections, frenchTitle) };
    const metaFr = localizeMeta(record, translate);
    const related = relatedEntries(record, en.related, domainRecords, domainCards);
    const title = titles.get(record.id);
    const art = validArt.get(record.coverId ?? record.id);
    if (record.coverId && !art) throw new Error(`Missing guide cover artwork for ${record.id}`);
    const aliases = [...new Set((record.aliases ?? []).filter((term) => term && term !== record.title))];
    const memberGroups = memberships.get(record.id);
    const artTitle = titles.get(record.coverId) ?? title;
    for (const locale of locales) {
      const result = render[locale];
      const localizedArt = art ? { ...art, alt: locale === 'fr' ? art.altFr || artTitle.fr : art.alt || artTitle.en } : undefined;
      const groupLinks = memberGroups ? entryLinks(memberGroups, locale) : undefined;
      details[locale][record.id] = {
        id: record.id, category: record.category, kind: record.kind,
        title: title[locale], otherTitle: title[locale === 'en' ? 'fr' : 'en'], summary: result.summary,
        aliases, meta: locale === 'fr' ? metaFr : record.meta, art: localizedArt,
        bodyHtml: result.bodyHtml, bodyLanguage: locale, translation: localization.translationStatus(record, locale),
        sourceUrl: record.localSourceUrl ?? record.sourceUrl, sourceLabel: record.sourceLabel, sourcePage: record.sourcePage,
        extraSources: [
          ...(record.extraSources ?? []),
          ...(record.localSourceUrl ? [{ label: 'Daggerheart.com', url: record.sourceUrl }] : []),
        ],
        related: entryLinks(related, locale, record.kind),
        cultures: record.kind === 'adversary' ? groupLinks : undefined,
        sceneGuides: record.kind === 'environment' ? groupLinks : undefined,
      };
    }
    addEntry(record, title, aliases, render);
  }

  return { details, unresolved };
}
