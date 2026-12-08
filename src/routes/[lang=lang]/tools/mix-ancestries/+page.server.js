import { locales } from '#lib/catalogue.js';
import mixer from '#lib/generated/ancestry-mixer.json';

export const entries = () => locales.map((lang) => ({ lang }));

export function load({ params }) {
  return { locale: params.lang, ancestries: mixer.ancestries[params.lang], portraits: mixer.portraits };
}
