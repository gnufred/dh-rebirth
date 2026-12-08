import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { prepareFind } from '../../src/lib/search.js';
import { searchDestination } from '../../src/lib/search-destinations.js';

import { appPath, loadData } from './helpers.mjs';

export async function measureSearch(page, search) {
  const { metadata, index } = loadData('search-index');
  const rows = new Map(loadData('search-labels').map((row) => [row.id, row]));
  const find = prepareFind(metadata, index);
  const phrases = ['visually distinct', 'complication', 'spending hope', 'number of hit points', 'when you take a rest',
    'gains a hope', 'within very close', 'rolls with fear', 'marks an additional', 'total number of entities', 'at least major',
    'on a successful attack', 'mark a stress to', 'your next long rest', 'help an ally', 'a critical success', 'gains advantage',
    'within far range', 'your spellcast trait', 'the target marks', 'they can mark', 'terrain and movement', 'shambling corpses',
    'ranged adversary'];
  const timings = [];
  for (const phrase of phrases) {
    const [id] = find(phrase);
    if (!id) continue;
    const row = rows.get(id);
    const destination = appPath(searchDestination(row, 'en'));
    await search.fill('');
    const before = performance.now();
    await search.fill(phrase);
    await page.waitForFunction((href) => document.querySelector('#quick-search-results a')?.getAttribute('href') === href, destination, { timeout: 5000 });
    timings.push(performance.now() - before);
  }
  timings.shift();
  timings.sort((a, b) => a - b);
  const p95 = timings[Math.ceil(timings.length * 0.95) - 1];
  console.log(`Warm full-text lookup p95 ${Math.round(p95)} ms over ${timings.length} actual browser queries`);
  assert.ok(timings.length >= 15, 'Enough warm searches for a useful timing sample');
}
