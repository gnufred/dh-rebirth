import { writeFile } from 'node:fs/promises';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import { canonicalUrl } from './src/lib/canonical-url.js';

const staticAdapter = adapter({ pages: 'build' });
const pagesAdapter = {
  ...staticAdapter,
  async adapt(builder) {
    await staticAdapter.adapt(builder);
    const siteRoot = builder.config.paths.base + '/';
    const entries = [...builder.prerendered.pages.keys()].sort().map((path) => {
      const url = canonicalUrl(path, siteRoot).replaceAll('&', '&amp;');
      return '<url><loc>' + url + '</loc></url>';
    });
    const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...entries, '</urlset>', ''].join('\n');
    await writeFile('build/sitemap.xml', sitemap);
  },
};

export default defineConfig({
  plugins: [sveltekit({
    adapter: pagesAdapter,
    preprocess: vitePreprocess(),
    paths: { base: process.env.DH_BASE_PATH ?? '', relative: false },
    prerender: { handleHttpError: 'fail' },
  })],
});
