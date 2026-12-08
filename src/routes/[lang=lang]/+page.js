import { locales } from '#lib/catalogue.js';

export const entries = () => locales.map((lang) => ({ lang }));
