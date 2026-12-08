import { categories, locales } from '#lib/catalogue.js';

export const entries = () => locales.flatMap((lang) => categories.map(({ id }) => ({ lang, category: id })));
export const load = ({ params }) => ({ categoryId: params.category });
