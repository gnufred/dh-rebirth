import { locales } from '#lib/catalogue.js';
import mixer from '#lib/generated/ancestry-mixer.json';
import builder from '#lib/generated/character-builder.json';

export const entries = () => locales.map((lang) => ({ lang }));

export function load({ params: { lang } }) {
  return { locale: lang, cards: builder[lang], ancestries: mixer.ancestries[lang] };
}
