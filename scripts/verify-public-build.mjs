import { open, readdir, readFile } from 'node:fs/promises';
import { extname, join, relative, sep } from 'node:path';
import { locales } from '../src/lib/catalogue.js';
import { readSrd } from './records.mjs';

const root = 'build';
const source = await readSrd();
const sourceIds = new Set(source.map(({ id }) => id));
const ancestries = new Set(source.filter(({ kind }) => kind === 'ancestry').map(({ id }) => id.slice('ancestry--'.length)));
const data = async (path) => JSON.parse(await readFile(join(root, 'data', path), 'utf8'));
const coverage = await data('coverage.json');

for (const { id, sourceLabel } of coverage.records) {
  if (sourceIds.has(id) || id === 'resource--sources' || (/^(?:culture|scene-guide)--/u.test(id) && sourceLabel === 'Daggerheart SRD 2.0')) continue;
  throw new Error('Unexpected public catalogue entry ' + id);
}
const records = new Set(coverage.records.map(({ id }) => id));
if (coverage.imported !== sourceIds.size || [...sourceIds].some((id) => !records.has(id))) {
  throw new Error('The public catalogue is missing SRD entries');
}
for (const locale of locales) {
  const files = await readdir(join(root, 'data', 'entry', locale));
  if (files.length !== records.size || files.some((file) => !file.endsWith('.json') || !records.has(file.slice(0, -5)))) {
    throw new Error('Unexpected files in the ' + locale + ' catalogue');
  }
}

function expectedArtwork(file) {
  if (file === 'cover.webp') return true;
  if (/^placeholders\/(?:codex|travelers|arcana|provisions|tracks|wilderness|maps)(?:-thumb)?\.webp$/u.test(file)) return true;
  if (file.startsWith('mixed/') && file.endsWith('.webp')) {
    const [left, right, ...extra] = file.slice(6, -5).split('--');
    return extra.length === 0 && left < right && ancestries.has(left) && ancestries.has(right);
  }
  return !file.includes('/') && file.endsWith('.webp') && records.has(file.slice(0, -5).replace(/-thumb$/u, ''));
}

async function isWebP(file) {
  const handle = await open(file);
  try {
    const header = Buffer.alloc(12);
    await handle.read(header, 0, header.length, 0);
    return header.toString('ascii', 0, 4) === 'RIFF' && header.toString('ascii', 8) === 'WEBP';
  } finally {
    await handle.close();
  }
}

const extensions = new Map([
  ...locales.map((locale) => [locale, ['.html', '.json']]),
  ['_app', ['.css', '.js', '.json', '.woff', '.woff2']],
  ['art', ['.webp']], ['data', ['.json']], ['licenses', ['.md', '.txt']],
]);
const topLevelFiles = new Set(['index.html', 'mark.svg', 'sitemap.xml']);
const topLevelDirectories = new Set([...locales, '_app', 'art', 'data', 'licenses']);
const restricted = /(?:the void\s*(?:#|%23)[45]|-void[45]\b|\/sources\/(?:blood-hunter|summoner)\.pdf|colossus--|campaign-rule--|campaign--(?:the-|five-|beast-|motherboard|colossus-|castle-|reign-|dark-|journey-)|\/home\/[^/\s"'\\]+\/|\/local\/character-portrait)/iu;
for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
  const file = join(entry.parentPath, entry.name);
  const path = relative(root, file).split(sep).join('/');
  const [top] = path.split('/');
  if (entry.isSymbolicLink() || !(topLevelDirectories.has(top) || topLevelFiles.has(path))
      || path.split('/').some((part) => part.startsWith('.')) || /\.(?:pdf|ya?ml)$/iu.test(path)) {
    throw new Error('Unexpected file in site output ' + path);
  }
  if (!entry.isFile()) continue;
  if (!topLevelFiles.has(path) && !extensions.get(top)?.includes(extname(file))) {
    throw new Error('Unexpected artifact type ' + path);
  }
  if (top === 'art' && !expectedArtwork(path.slice(4))) throw new Error('Unexpected artwork ' + path);
  if (top === 'art' && !(await isWebP(file))) throw new Error('Invalid WebP artwork. Run git lfs pull for ' + path);
  if (/\.(?:html|json|js|css)$/u.test(path) && restricted.test(await readFile(file, 'utf8'))) {
    throw new Error('Private or excluded material in ' + path);
  }
}
if (!/<svg(?:\s|>)/u.test(await readFile(join(root, 'mark.svg'), 'utf8'))) {
  throw new Error('Invalid SVG site mark. Run git lfs pull.');
}
await Promise.all(['MIT.txt', 'content.md', 'fontsource-variable-dm-sans.txt', 'fontsource-instrument-serif.txt'].map((file) =>
  readFile(join(root, 'licenses', file), 'utf8')));
console.log('Verified public HTML, assets, and ' + records.size + ' catalogue entries in both languages');
