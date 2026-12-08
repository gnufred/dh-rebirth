import { locales } from '#lib/catalogue.js';
import catalogue from '#lib/generated/encounter-manager.json';

export const entries = () => locales.map((lang) => ({ lang }));

export function load({ params: { lang } }) {
  return { locale: lang, cards: catalogue[lang] };
}
