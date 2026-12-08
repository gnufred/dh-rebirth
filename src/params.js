import { defineParams } from '@sveltejs/kit/params';
import { categories, locales } from '#lib/catalogue.js';

const categoryIds = new Set(categories.map(({ id }) => id));

export const params = defineParams({
  lang: (value) => locales.includes(value) ? value : undefined,
  category: (value) => categoryIds.has(value) ? value : undefined,
});
