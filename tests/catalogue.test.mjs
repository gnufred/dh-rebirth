import { readFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { defaultTreeAdapter as tree, parseFragment, serialize } from 'parse5';
import { browseUrl, normalizeText, readBrowse } from '../src/lib/catalogue.js';
import { guideForRecord, guideUrl } from '../src/lib/guide.js';
import { prepareFind } from '../src/lib/search.js';
import { lookupFactory, readingNodes, renderEntry } from '../scripts/render-content.mjs';
import { createFrenchLocalization } from '../scripts/catalogue-localization.mjs';
import { polishFrench } from '../scripts/french-terminology.mjs';

const get = (path) => readFile(`static/data/${path}`, 'utf8').then(JSON.parse);

function readingHtml(body) {
  const fragment = tree.createDocumentFragment();
  function append(parent, nodes) {
    for (const node of nodes) {
      if (typeof node === 'string') {
        tree.insertText(parent, node);
      } else {
        const [tag, attributes, children = []] = node;
        const element = tree.createElement(tag, 'http://www.w3.org/1999/xhtml',
          Object.entries(attributes ?? {}).map(([name, value]) => ({ name, value })));
        tree.appendChild(parent, element);
        append(element, children);
      }
    }
  }
  append(fragment, body);
  return serialize(fragment).trim();
}

test('accent folding and browse URL round-trip section and filters', () => {
  assert.equal(normalizeText('Évasion, savoir et d’Espoir'), 'evasion savoir et d espoir');
  const url = new URL(browseUrl('fr', 'bestiary', { entry: 'adversary--acid-burrower', tier: 1, role: 'solo', query: 'acidé' }, 'acid-bath'), 'http://localhost');
  assert.equal(url.pathname, '/fr/bestiary/');
  assert.equal(url.hash, '#acid-bath');
  assert.equal(readBrowse(url.searchParams).query, 'acidé');
  assert.equal(readBrowse(url.searchParams).tier, '1');
});

test('renderer resolves wiki links, preserves local headings, and rejects unsafe markup', () => {
  const raw = { id: 'rule--entry', category: 'rules', kind: 'rule', body: '## Action\n\n[[Entries/rule/Second|Second]]. <a href="javascript:alert(1)" onclick="alert(1)">bad</a>\n\n<script>bad()</script>', file: 'Entries/rule/Entry' };
  const second = { id: 'rule--second', category: 'rules', file: 'Entries/rule/Second' };
  const lookup = lookupFactory([raw, second]);
  const rendered = renderEntry(raw, 'fr', lookup, (term) => term === 'Action' ? 'Action locale' : term, new Set());
  assert.match(rendered.bodyHtml, /id="action"/);
  assert.match(rendered.bodyHtml, /href="\/fr\/rules\/\?entry=rule--second"/);
  assert.doesNotMatch(rendered.bodyHtml, /<script|javascript:|onclick=/);
  assert.equal(readingHtml(readingNodes(parseFragment(rendered.bodyHtml))), rendered.bodyHtml.trim());
  assert.ok(rendered.related.has('rule--second'));
});

test('coverage uses the public SRD inputs and both languages', async () => {
  const { records, imported, unresolvedLinks } = await get('coverage.json');
  const source = JSON.parse(await readFile('content/srd.json', 'utf8'));
  const published = new Set(records.map(({ id }) => id));
  assert.equal(imported, source.length);
  assert.ok(source.every(({ id }) => published.has(id)));
  assert.deepEqual(unresolvedLinks, []);
  assert.ok(records.every(({ id }) => !/^(?:colossus|campaign-rule)--|(?:void[45]|resource--glossary)$/u.test(id)));
  const classes = (await get('en-characters.json')).filter(({ kind }) => kind === 'class');
  assert.equal(classes.length, 13);
});

test('catalogue and search contain only live entries and omit Status', async () => {
  const { counts, records } = await get('coverage.json');
  const search = await get('search-labels.json');
  const entries = new Set(records.map(({ id }) => id));
  assert.ok(records.every((row) => !('status' in row) && !row.id.startsWith('source--')));
  for (const row of search) {
    assert.ok(!('status' in row) && row.kind !== 'source');
    if (row.entry) assert.ok(entries.has(row.entry), row.entry);
  }
  for (const locale of ['en', 'fr']) {
    const filenames = await readdir(`static/data/entry/${locale}`);
    assert.deepEqual(filenames.sort(), [...entries].map((id) => `${id}.json`).sort());
    for (const category of Object.keys(counts)) {
      const rows = await get(`${locale}-${category}.json`);
      assert.ok(rows.every((row) => !('status' in row) && row.kind !== 'source'));
    }
  }
});

test('French coverage distinguishes untranslated titles from retained names', async () => {
  const localization = createFrenchLocalization({ 'Missing Title': 'Missing Title' }, {}, { Aetheris: 'Aetheris' });
  assert.equal(localization.titleInFrench({ id: 'named', title: 'Aetheris' }), 'Aetheris');
  assert.equal(localization.titleInFrench({ id: 'missing', title: 'Missing Title' }), 'Missing Title');
  assert.equal(localization.translationStatus({ id: 'missing', bodyFr: 'Contenu' }, 'fr'), 'fallback');
  assert.deepEqual([...localization.untranslatedTitles], ['missing']);

  const { untranslatedEntries, untranslatedTitles, untranslatedPhrases } = await get('coverage.json');
  assert.equal(untranslatedEntries, 0);
  assert.deepEqual(untranslatedTitles, []);
  assert.equal(untranslatedPhrases, 0);
});

test('French titles carry through to galleries, bilingual search, and related links', async () => {
  const read = (id) => get(`entry/fr/${id}.json`);
  const [weapon, scene, arcana, names, { metadata, index }] = await Promise.all([
    read('weapon--advanced-brass-knuckles'), read('scene-guide--markets-and-intrigue'), read('domain--arcana'),
    get('search-labels.json'), get('search-index.json'),
  ]);
  assert.equal(weapon.title, 'Poing américain avancé');
  assert.equal(weapon.otherTitle, 'Advanced Brass Knuckles');
  assert.ok(scene.related.some(({ id, title }) => id === 'environment--bustling-marketplace' && title === 'Marché animé'));
  assert.ok(arcana.related.some(({ id, title, level }) => id === 'domain-card--rune-ward' && title === 'Protection runique' && level === 1));
  const search = prepareFind(metadata, index);
  assert.ok(search('Poing americain avance').includes(weapon.id));
  assert.ok(search('Advanced Brass Knuckles').includes(weapon.id));
  assert.equal(names.find(({ id }) => id === 'adversary--acid-burrower').fr, 'Fouisseur acide');
});

test('French Warlock rules retain dice and use project terminology', async () => {
  const guide = JSON.parse(await readFile('src/lib/generated/guides/fr/class--warlock.json', 'utf8'));
  const feud = guide.sections.find(({ id }) => id === 'subclass--pact-of-the-wrathful');
  const features = guide.sections.find(({ id }) => id === 'class-features');
  assert.equal(guide.title, 'Occultiste');
  assert.equal(guide.edition, 'Espoir et Peur');
  assert.match(readingHtml(feud.body), /Portée menaçante/);
  assert.doesNotMatch(readingHtml(feud.body), /Menacing Reach|Patron Die|Hit Points|\bFavor\b/u);
  assert.match(readingHtml(features.body), /Dé du protecteur.*d6.*d8/u);
  assert.equal(polishFrench('Faites un Roll de Spellcast (13) ou un Strength Reaction Roll.'),
    'Faites un jet d’Incantation (13) ou un jet de réaction de Force.');
});

test('representative bestiary records preserve mechanics and stable anchors by language', async () => {
  const [en, fr] = await Promise.all(['en', 'fr'].map((lang) => get(`entry/${lang}/adversary--acid-burrower.json`)));
  for (const field of ['hp', 'stress', 'difficulty', 'thresholds', 'attackModifier']) assert.equal(en.meta[field], fr.meta[field]);
  assert.match(readingHtml(en.body), /id="acid-bath"/);
  assert.match(readingHtml(fr.body), /id="acid-bath"/);
  assert.match(readingHtml(fr.body), /1d10/);
  assert.match(readingHtml(fr.body), /Éruption/u);
  assert.doesNotMatch(readingHtml(fr.body), /▁/u);
});

test('the SRD Library follows the same chapter and topic order in English and French', async () => {
  const library = JSON.parse(await readFile('src/lib/generated/library.json', 'utf8'));
  const entries = new Set((await get('coverage.json')).records.map(({ id }) => id));
  const order = (books) => books.map(({ id, chapters }) => [id, chapters.map((chapter) => [chapter.id, chapter.topics.map((topic) => topic.id)])]);
  assert.deepEqual(order(library.en), order(library.fr));
  for (const locale of ['en', 'fr']) {
    for (const book of library[locale]) {
      assert.equal(book.official, 'https://www.daggerheart.com/srd/');
      assert.ok(book.art.src);
      for (const chapter of book.chapters) {
        assert.ok(chapter.topics.length);
        for (const topic of chapter.topics) {
          if (topic.record) assert.ok(entries.has(topic.record), topic.record);
          else assert.ok(topic.collection.kinds.length);
        }
      }
    }
  }
});

test('bilingual Bestiary cultures cover every creature with reciprocal family links', async () => {
  for (const locale of ['en', 'fr']) {
    const records = await get(`${locale}-bestiary.json`);
    const cultures = records.filter(({ kind }) => kind === 'culture');
    const creatures = records.filter(({ kind }) => kind === 'adversary');
    const load = (id) => get(`entry/${locale}/${id}.json`);
    const profiles = await Promise.all(cultures.map(({ id }) => load(id)));
    const expected = new Map(creatures.map(({ id }) => [id, []]));
    const creatureById = new Map(creatures.map((creature) => [creature.id, creature]));
    const compareTitles = new Intl.Collator(locale, { numeric: true }).compare;
    for (const profile of profiles) {
      assert.ok(profile.art?.src && profile.sourceUrl && profile.related.length > 0);
      const ordered = [...profile.related].sort((a, b) => a.tier - b.tier || compareTitles(a.title, b.title));
      assert.deepEqual(profile.related, ordered, `${locale}/${profile.id} orders its members by tier and title`);
      for (const member of profile.related) {
        const creature = creatureById.get(member.id);
        assert.ok(creature, `${profile.id} links to a known adversary`);
        assert.equal(member.kind, creature.kind);
        assert.equal(member.tier, creature.meta.tier);
        assert.equal(member.art?.src, creature.art?.src);
        assert.equal(member.href, browseUrl(locale, 'bestiary', { entry: member.id }));
        expected.get(member.id).push(profile.id);
      }
    }
    const members = await Promise.all(creatures.map(({ id }) => load(id)));
    for (const member of members) {
      assert.ok(member.cultures?.length, `${member.id} has a family`);
      assert.deepEqual(member.cultures.map(({ id }) => id).sort(), expected.get(member.id).sort());
    }
    assert.ok(expected.get('adversary--kelpie').length > 1);
    assert.ok(profiles.find(({ id }) => id === 'culture--dragon-lineages').extraSources.some(({ label }) => label.includes('Beowulf')));
  }
});

test('tiered catalogues list lower tiers first and alphabetize each group', async () => {
  for (const locale of ['en', 'fr']) {
    const compareTitles = new Intl.Collator(locale, { numeric: true }).compare;
    for (const category of ['characters', 'equipment', 'bestiary', 'environments']) {
      const list = await get(`${locale}-${category}.json`);
      for (let index = 1; index < list.length; index += 1) {
        const previous = list[index - 1];
        const current = list[index];
        const previousTier = Number(previous.meta?.tier ?? Infinity);
        const currentTier = Number(current.meta?.tier ?? Infinity);
        const ordered = previousTier === currentTier
          ? compareTitles(previous.title, current.title) <= 0
          : previousTier < currentTier;
        assert.ok(ordered, `${locale}/${category}: ${previous.title} should come before ${current.title}`);
      }
    }
  }
});

test('domain cards list lower levels first and alphabetize within each level', async () => {
  for (const locale of ['en', 'fr']) {
    const catalogue = await get(`${locale}-domains.json`);
    const cards = catalogue.filter(({ kind }) => kind === 'domain-card');
    const compareTitles = new Intl.Collator(locale, { numeric: true }).compare;
    const expected = [...cards].sort((a, b) => a.meta.level - b.meta.level || compareTitles(a.title, b.title));
    assert.deepEqual(catalogue.slice(0, cards.length).map(({ id }) => id), expected.map(({ id }) => id));
    assert.equal(cards[0].meta.level, 1);
    assert.equal(cards.at(-1).meta.level, 10);
    for (const domain of catalogue.filter(({ kind }) => kind === 'domain')) {
      const key = domain.meta.domain ?? domain.id.slice('domain--'.length);
      const detail = await get(`entry/${locale}/${domain.id}.json`);
      const children = detail.related.filter(({ level }) => level !== undefined);
      const deck = expected.filter(({ meta }) => meta.domain === key);
      assert.deepEqual(children.map(({ id }) => id), deck.map(({ id }) => id), `${locale}/${domain.id}`);
      for (const [index, child] of children.entries()) {
        assert.equal(child.level, deck[index].meta.level);
        assert.equal(child.art?.src, deck[index].art?.src);
        assert.equal(child.href, browseUrl(locale, 'domains', { entry: child.id, kind: 'domain-card', domain: key }));
      }
      assert.doesNotMatch(readingHtml(detail.body), /id="cards-by-level"/u);
    }
  }
});

test('SRD cards have a rules body without duplicated facts or related entries', async () => {
  for (const locale of ['en', 'fr']) {
    const catalogue = await get(`${locale}-domains.json`);
    const cards = catalogue.filter(({ kind }) => kind === 'domain-card');
    const details = await Promise.all(cards.map(({ id }) => get(`entry/${locale}/${id}.json`)));
    for (const { id, related, body, summary, meta, sourceUrl } of details) {
      const bodyHtml = readingHtml(body);
      const label = `${locale}/${id}`;
      assert.deepEqual(related, [], label);
      assert.doesNotMatch(bodyHtml, /id="(?:related-entries|entrees-associees|entrees-connexes)"/u, label);
      assert.doesNotMatch(bodyHtml, /<p><strong>(?:Level|Niveau) \d+ · [^·]+ · [^·]+<\/strong> · <strong>(?:Recall Cost|Coût de rappel)/iu, label);
      assert.doesNotMatch(summary, /^(?:Level|Niveau) \d+ ·/iu, label);
      assert.ok(bodyHtml.trim() && sourceUrl && meta.level && meta.domain && meta.cardType && meta.recallCost !== undefined, label);
    }
    const sprites = details.find(({ id }) => id === 'domain-card--forest-sprites');
    assert.match(readingHtml(sprites.body), /<ul>\s*<li>.*<\/li>\s*<li>.*<\/li>\s*<\/ul>/u);
    if (locale === 'fr') {
      const reviewed = details.find(({ id }) => id === 'domain-card--get-back-up');
      assert.match(readingHtml(reviewed.body), /dégâts Graves/u);
    }
  }
});

test('scene guides show all related environments with their art, role, and tier', async () => {
  for (const locale of ['en', 'fr']) {
    const catalogue = await get(`${locale}-environments.json`);
    const environments = new Map(catalogue.filter(({ kind }) => kind === 'environment').map((entry) => [entry.id, entry]));
    const load = (id) => get(`entry/${locale}/${id}.json`);
    const guides = await Promise.all(catalogue.filter(({ kind }) => kind === 'scene-guide').map(({ id }) => load(id)));
    const memberships = new Map([...environments.keys()].map((id) => [id, []]));
    const compareTitles = new Intl.Collator(locale, { numeric: true }).compare;
    for (const guide of guides) {
      assert.ok(guide.art?.src && guide.sourceUrl && guide.related.length > 1);
      const ordered = [...guide.related].sort((a, b) => a.tier - b.tier || compareTitles(a.title, b.title));
      assert.deepEqual(guide.related, ordered, `${locale}/${guide.id} orders its members by tier and title`);
      for (const member of guide.related) {
        const environment = environments.get(member.id);
        assert.ok(environment, `${guide.id} links to a known environment`);
        assert.equal(member.href, browseUrl(locale, 'environments', { entry: member.id }));
        assert.equal(member.tier, environment.meta.tier);
        assert.equal(member.role, environment.meta.role);
        assert.equal(member.kind, environment.kind);
        assert.equal(member.art?.src, environment.art?.src);
        memberships.get(member.id).push(guide.id);
      }
    }
    for (const entry of await Promise.all([...environments.keys()].map(load))) {
      assert.ok(entry.sceneGuides?.length, `${entry.id} has a scene guide`);
      assert.deepEqual(entry.sceneGuides.map(({ id }) => id).sort(), memberships.get(entry.id).sort());
    }
    assert.ok(memberships.get('environment--masquerade-ball').length > 1);
  }
});

test('Play Rules, GM Reference, and Sheets & Maps have dedicated artwork in both languages', async () => {
  const sections = [
    { id: 'rules', kind: 'rule', exampleId: 'rule--action-and-movement' },
    { id: 'gm', kind: 'rule', exampleId: 'rule--advanced-countdown-features' },
    { id: 'resources', exampleId: 'resource--sources' },
  ];

  for (const { id: section, kind, exampleId } of sections) {
    for (const locale of ['en', 'fr']) {
      const catalogue = await get(`${locale}-${section}.json`);
      const entries = kind ? catalogue.filter((entry) => entry.kind === kind) : catalogue;
      assert.ok(entries.some(({ id }) => id === exampleId), `${locale}/${section} includes its example entry`);
      for (const { id, title, art } of entries) {
        const label = `${locale}/${id}`;
        assert.equal(art?.src, `/art/${id}.webp`, `${label} portrait`);
        assert.equal(art.thumbnail, `/art/${id}-thumb.webp`, `${label} thumbnail`);
        assert.equal(art.alt, title, `${label} localized text`);
        assert.ok(art.width > 0 && art.height > 0, `${label} image dimensions`);
      }
    }
  }
});

test('all equipment is illustrated in both languages with dedicated artwork for armor and weapon tiers', async () => {
  const armorFamilies = [
    'banded-armor', 'brigandine-armor', 'chainmail-armor', 'full-plate-armor',
    'gambeson-armor', 'leather-armor', 'scale-mail-armor',
  ];
  const tierPrefixes = ['', 'improved-', 'advanced-', 'legendary-'];
  const catalogues = await Promise.all(['en', 'fr'].map(async (language) => {
    const equipment = await get(`${language}-equipment.json`);
    return [language, new Map(equipment.map((item) => [item.id, item]))];
  }));
  const [, english] = catalogues[0];
  const weaponFamilies = [...english.values()]
    .filter(({ kind, meta }) => kind === 'weapon' && meta.tier === 1)
    .map(({ id }) => id.slice('weapon--'.length))
    .filter((family) => tierPrefixes.every((prefix, index) =>
      english.get(`weapon--${prefix}${family}`)?.meta.tier === index + 1));
  assert.ok(weaponFamilies.includes('battleaxe'), 'Battleaxe has a complete four-tier progression');

  for (const [language, records] of catalogues) {
    const missing = [...records.values()]
      .filter(({ kind, art }) => kind !== 'source' && (!art?.src || !art.thumbnail || !(art.width > 0 && art.height > 0)))
      .map(({ id }) => id);
    assert.deepEqual(missing, [], `${language} equipment missing artwork`);

    for (const [kind, families] of [['armor', armorFamilies], ['weapon', weaponFamilies]]) {
      for (const family of families) {
        for (const [index, prefix] of tierPrefixes.entries()) {
          const id = `${kind}--${prefix}${family}`;
          const item = records.get(id);
          assert.equal(item?.meta.tier, index + 1, `${language}/${id} tier`);
          assert.equal(item.art.src, `/art/${id}.webp`, `${language}/${id} portrait`);
          assert.equal(item.art.thumbnail, `/art/${id}-thumb.webp`, `${language}/${id} thumbnail`);
        }
      }
    }

    const arcane = records.get('equipment--arcane-frame-wheelchair').art;
    assert.equal(arcane.src, '/art/equipment--arcane-frame-wheelchair.webp');
    assert.equal(records.get('equipment--legendary-arcane-frame-wheelchair').art.thumbnail, arcane.thumbnail);
    assert.notEqual(records.get('equipment--light-frame-wheelchair').art.src, arcane.src);
  }
});

test('guide chapters cover every class, subclass, and domain card in both languages', async () => {
  const loadGuide = (locale, id) => readFile(`src/lib/generated/guides/${locale}/${id}.json`, 'utf8').then(JSON.parse);
  for (const locale of ['en', 'fr']) {
    const characters = await get(`${locale}-characters.json`);
    const domains = await get(`${locale}-domains.json`);
    const classes = characters.filter(({ kind }) => kind === 'class');
    const subclasses = characters.filter(({ kind }) => kind === 'subclass');
    const cards = domains.filter(({ kind }) => kind === 'domain-card');

    for (const entry of classes) {
      const guide = await loadGuide(locale, entry.id);
      assert.equal(guide.title, entry.title);
      assert.ok(guide.sections.find(({ id }) => id === 'class-features').body?.length);
      const expected = subclasses.filter((item) => guideForRecord(item).topic === entry.id).map(({ id }) => id).sort();
      const sections = guide.sections.filter(({ id }) => id.startsWith('subclass--'));
      assert.deepEqual(sections.map(({ id }) => id).sort(), expected);
      assert.ok(sections.every(({ body, sources }) => body?.length && sources.length));
      const choices = guide.sections.find(({ id }) => id === 'choose-a-subclass').links;
      for (const section of sections) {
        const card = choices.find(({ href }) => href === guideUrl(locale, entry.id, section.id));
        assert.ok(card?.art?.src, `${locale}/${section.id} has card artwork`);
        assert.deepEqual(section.art, card.art, `${locale}/${section.id} reuses the card artwork`);
      }
    }

    for (const entry of domains.filter(({ kind }) => kind === 'domain')) {
      const guide = await loadGuide(locale, entry.id);
      const levels = guide.sections.filter(({ id }) => id.startsWith('level-'));
      assert.equal(levels.length, 10);
      for (const level of levels) {
        const expected = cards.filter((card) => guideForRecord(card).topic === entry.id && `level-${card.meta.level}` === level.id);
        assert.deepEqual(level.entries.map(({ id }) => id).sort(), expected.map(({ id }) => id).sort());
        assert.ok(level.entries.every(({ body, sources }) => body?.length && sources.length));
      }
    }
  }
});

test('guide chapters and level anchors use the shared search index', async () => {
  const { metadata, index } = await get('search-index.json');
  const rows = new Map((await get('search-labels.json')).map((row) => [row.id, row]));
  const find = prepareFind(metadata, index);
  const bard = rows.get(find('Bard class guide')[0]);
  assert.equal(guideUrl('en', bard.topic, bard.anchor), '/en/guide/class--bard/');
  const sage = rows.get(find('Sagesse niveau 8')[0]);
  assert.equal(guideUrl('fr', sage.topic, sage.anchor), '/fr/guide/domain--sage/#level-8');
  assert.equal(find('Forest Sprites')[0], 'domain-card--forest-sprites');
});
