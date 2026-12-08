import { mkdir, readFile, rm } from 'node:fs/promises';
import { categories, locales, quickReferences } from '../src/lib/catalogue.js';
import { readSrd } from './records.mjs';
import { assembleCatalogue } from './catalogue-entries.mjs';
import { createCatalogueIndex } from './catalogue-index.mjs';
import { createFrenchLocalization } from './catalogue-localization.mjs';
import { writeCatalogueEntries, writeEncounterCatalogue } from './catalogue-output.mjs';
import { credits } from './source-records.mjs';
import { artworks } from './art-records.mjs';
import { buildCatalogueGroups } from './catalogue-groups.mjs';
import { writeLearningGuides } from './learning-guides.mjs';
import { writeLibrary } from './library.mjs';
import { writeAncestryMixer } from './ancestry-mixer.mjs';
import { writeCharacterBuilder } from './character-builder.mjs';
import { writeJson } from './content-utils.mjs';
import { writeLicenses } from './write-licenses.mjs';

const generated = 'src/lib/generated';
const getJson = async (file) => JSON.parse(await readFile('content/' + file, 'utf8'));
const imported = await readSrd();
const groups = buildCatalogueGroups(imported);
const records = [...imported, ...groups.records, credits];
const ids = new Set(records.map(({ id }) => id));
if (ids.size !== records.length) throw new Error('Duplicate catalogue IDs');
for (const record of records) {
  if (!categories.some(({ id }) => id === record.category) || !record.title || !record.sourceUrl) {
    throw new Error('Invalid catalogue record ' + record.id);
  }
}
for (const quick of quickReferences) {
  if (records.find(({ id }) => id === quick.id)?.category !== quick.category) {
    throw new Error('Invalid dashboard link ' + quick.id);
  }
}

const [dictionary, overrides, titles, validArt] = await Promise.all([
  getJson('fr.json'), getJson('french-overrides.json'), getJson('french-catalogue-titles.json'), artworks(records),
]);
const localization = createFrenchLocalization(dictionary, overrides, titles);
const search = createCatalogueIndex();
const { details, unresolved } = assembleCatalogue(records, {
  localization, validArt, memberships: groups.memberships, addEntry: search.addEntry,
});
const { phrases, skipped, untranslatedTitles } = localization;

if (process.argv.includes('--phrases')) {
  await mkdir('.cache/translation', { recursive: true });
  await writeJson('.cache/translation/phrases.json', [...phrases]);
  console.log(phrases.size + ' untranslated segments across ' + skipped.size + ' entries');
  process.exit(0);
}

await Promise.all([generated, 'static/data'].map((directory) => rm(directory, { recursive: true, force: true })));
await Promise.all([mkdir(generated, { recursive: true }), ...locales.map((locale) => mkdir('static/data/entry/' + locale, { recursive: true }))]);
const counts = Object.fromEntries(categories.map(({ id }) => [id, records.filter((record) => record.category === id).length]));
const images = records.filter(({ id }) => validArt.has(id)).length;
const summary = { counts, total: records.length, adversaries: imported.filter(({ kind }) => kind === 'adversary').length, images };
const dashboardArtIds = {
  characters: 'class--guardian', domains: 'domain--arcana', equipment: 'weapon--shortsword',
  bestiary: 'adversary--acid-burrower', environments: 'environment--abandoned-grove',
};
const categoryArt = Object.fromEntries(Object.entries(dashboardArtIds).map(([category, id]) => [category, validArt.get(id)]));
const guideTopics = await writeLearningGuides(generated, details, search.addSearch);
await Promise.all([
  writeLibrary(generated, details, validArt, search.addSearch),
  writeAncestryMixer(generated, details),
  writeCharacterBuilder(generated, details),
  writeEncounterCatalogue(generated, details),
  writeJson(generated + '/dashboard.json', { ...summary, categoryArt }),
  writeCatalogueEntries(records, details),
  writeLicenses(),
]);
await Promise.all([
  writeJson('static/data/search-labels.json', search.searchRows),
  writeJson('static/data/search-index.json', search.index()),
  writeJson('static/data/coverage.json', {
    ...summary, guideTopics, imported: imported.length,
    records: records.map(({ id, category, sourceLabel, sourceUrl }) => ({ id, category, sourceLabel, sourceUrl })),
    untranslatedEntries: skipped.size, untranslatedTitles: [...untranslatedTitles], untranslatedPhrases: phrases.size,
    unresolvedLinks: [...unresolved],
    missingBestiaryArt: imported.filter(({ kind, id }) => kind === 'adversary' && !validArt.has(id)).map(({ id, title }) => ({ id, title })),
  }),
]);
console.log('Built ' + records.length + ' catalogue entries and ' + guideTopics + ' bilingual guide topics');
