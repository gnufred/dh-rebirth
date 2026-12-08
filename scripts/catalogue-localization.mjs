import { normalizeText } from '../src/lib/catalogue.js';
import { polishFrench } from './french-terminology.mjs';

export function createFrenchLocalization(dictionary, overrides, catalogueTitles) {
  const titlePairs = Object.entries({ ...catalogueTitles, ...overrides.titles });
  const reviewedTitles = new Map(titlePairs.map(([title, translation]) => [normalizeText(title), translation]));
  const untranslatedTitles = new Set();
  const phrases = new Set();
  const doNotTranslate = /^(?:[\d+\-–—/.,()%×*\s]+|d\d+|[-–—•|]+)$/iu;
  const skipped = new Set();

  function translator(id) {
    return (phrase) => {
      const value = phrase.trim();
      if (!/\p{L}/u.test(value) || doNotTranslate.test(value) || value.startsWith('https://')) return phrase;
      const reviewedPhrase = overrides.phrases?.[value];
      if (reviewedPhrase) return reviewedPhrase;
      if (value.endsWith(':')) {
        const label = overrides.phrases?.[value.slice(0, -1).trimEnd()];
        if (label) return `${label}\u00a0:`;
      }
      const reviewed = reviewedTitles.get(normalizeText(value));
      if (reviewed) return reviewed;
      if (dictionary[value] !== undefined) return polishFrench(dictionary[value]);
      phrases.add(value);
      skipped.add(id);
      return phrase;
    };
  }

  function titleInFrench(record) {
    if (record.titleFr) return record.titleFr;
    const titleKey = normalizeText(record.title);
    const reviewed = reviewedTitles.get(titleKey);
    if (reviewed) return reviewed;
    const translated = translator(record.id)(record.title);
    if (translated === record.title) {
      untranslatedTitles.add(record.id);
      skipped.add(record.id);
    }
    return translated;
  }

  function translationStatus(record, locale) {
    if (locale === 'en') return 'original';
    if (skipped.has(record.id)) return 'fallback';
    return record.bodyFr ? 'reviewed' : 'working';
  }

  return { translator, titleInFrench, translationStatus, phrases, skipped, untranslatedTitles };
}
