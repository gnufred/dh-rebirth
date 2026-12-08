import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assembleCatalogue } from '../scripts/catalogue-entries.mjs';
import { createCatalogueIndex } from '../scripts/catalogue-index.mjs';
import { createFrenchLocalization } from '../scripts/catalogue-localization.mjs';
import { planLoadout } from '../src/lib/character-builder/loadout.js';
import { readPlan, writePlan } from '../src/lib/character-builder/plan-file.js';
import { newPlan } from '../src/lib/character-builder/plan.js';
import { indexBuildCards, planProgression } from '../src/lib/character-builder/progression.js';
import { readEncounter, writeEncounter } from '../src/lib/encounter-manager/encounter-file.js';
import { battleBudget, newEncounter, passSpotlight, startEncounter } from '../src/lib/encounter-manager/encounter.js';
import { searchDestination } from '../src/lib/search-destinations.js';
import { prepareFind } from '../src/lib/search.js';

test('older character YAML keeps saved choices and supplies defaults for missing loadouts', () => {
  const plan = readPlan(`version: 1
name: Rémi
portrait: portraits/remi.webp
level1:
  description: Earlier character notes
  background: Old background
  connections: Old connections
  features:
    companion-name: Kite
  traits:
    Presence: 0
  experiences: [Field Medic, Old Rival]
levels:
  "5":
    experience: Investigator
    notes: Earlier level notes
    features:
      vitality-1: hitPoint
`);

  assert.equal(plan.name, 'Rémi');
  assert.equal(plan.portrait, 'portraits/remi.webp');
  assert.equal(plan.level1.traits.Presence, 0);
  assert.deepEqual(plan.level1.experiences, ['Field Medic', 'Old Rival']);
  assert.equal(plan.levels[5].experience, 'Investigator');
  assert.deepEqual(plan.level1.loadout, ['', '', '', '', '']);
  assert.deepEqual(plan.levels[5].loadout, ['', '', '', '', '']);
  const exported = writePlan(plan);
  assert.doesNotMatch(exported, /^\s+(description|background|connections|features|notes):/mu);
  assert.deepEqual(readPlan(exported), plan);
});

test('encounter YAML round-trips the prepared roster and an in-progress scene', () => {
  const encounter = readEncounter(`kind: dh-rebirth-encounter
version: 1
name: Pont brisé
adversaries:
  - { id: 1, cardId: adversary--scout, quantity: 1 }
countdowns:
  - { id: 1, name: Crossing, kind: progress, start: 4 }
run:
  spotlight: gm
  actors:
    - { id: 1, cardId: adversary--scout, status: active, hp: 2, spotlights: 1 }
  countdowns:
    - { id: 1, name: Crossing, kind: progress, start: 4, remaining: 0 }
`);

  assert.equal(encounter.name, 'Pont brisé');
  assert.equal(encounter.adversaries[0].cardId, 'adversary--scout');
  assert.equal(encounter.countdowns[0].start, 4);
  assert.equal(encounter.run.countdowns[0].remaining, 0);
  assert.equal(encounter.run.actors[0].hp, 2);
  assert.equal(encounter.run.spotlight, 'gm');
  assert.deepEqual(readEncounter(writeEncounter(encounter)), encounter);
});

test('a malformed encounter file is rejected', () => {
  const malformed = 'kind: dh-rebirth-encounter\nversion: 1\nadversaries: [\n';
  assert.throws(() => readEncounter(malformed), { message: 'Invalid YAML' });
});

test('a level-five card becomes eligible and playable at the tier boundary', () => {
  const starter = 'domain-card--trail-mark';
  const advanced = 'domain-card--find-passage';
  const catalogue = indexBuildCards([
    { id: 'class--wayfinder', kind: 'class', meta: { domains: ['path'] } },
    { id: starter, kind: 'domain-card', meta: { domain: 'path', level: 1 } },
    { id: advanced, kind: 'domain-card', meta: { domain: 'path', level: 5 } },
    { id: 'domain-card--light-signal', kind: 'domain-card', meta: { domain: 'beacon', level: 2 } },
  ], false);
  const plan = newPlan();
  plan.level1.class = 'class--wayfinder';
  plan.level1.domainCards[0] = starter;
  for (const level of [4, 5]) {
    plan.levels[level].domainCard = advanced;
    plan.levels[level].loadout[0] = advanced;
  }

  const { levels } = planProgression(plan, catalogue);
  const fourth = levels.find(({ level }) => level === 4);
  assert.equal(fourth.tier, 2);
  assert.equal(fourth.domainCard.invalid, true);
  assert.equal(planLoadout(fourth.acquired, plan.levels[4].loadout).slots[0].invalid, true);

  const fifth = levels.find(({ level }) => level === 5);
  assert.equal(fifth.tier, 3);
  assert.deepEqual(fifth.domainCard.options.map(({ id }) => id), [advanced]);
  assert.equal(fifth.domainCard.selected.id, advanced);
  const loadout = planLoadout(fifth.acquired, plan.levels[5].loadout);
  assert.equal(loadout.count, 1);
  assert.deepEqual(loadout.vault.map(({ id }) => id), [starter]);
});

test('minions share party-sized Battle Point groups across the opening roster and reserves', () => {
  const cardId = 'adversary--scout';
  const catalogue = new Map([[cardId, { meta: { role: 'minion', tier: 1 } }]]);
  const scene = newEncounter();
  scene.adversaries = [
    { id: 1, cardId, quantity: 3, reserve: false },
    { id: 2, cardId, quantity: 3, reserve: true },
  ];

  const { budget, adjustments, total, opening, reserves, partialMinions } = battleBudget(scene, catalogue);
  assert.deepEqual({ budget, total, opening, reserves, partialMinions },
    { budget: 15, total: 2, opening: 1, reserves: 1, partialMinions: 2 });
  assert.deepEqual(adjustments, [['lightRoster', 1]]);
  scene.adversaries[1].quantity = 1;
  const fullGroup = battleBudget(scene, catalogue);
  assert.equal(fullGroup.total, 1);
  assert.equal(fullGroup.reserves, 0);
  assert.equal(fullGroup.partialMinions, 0);
  scene.adversaries.push({ id: 3, cardId: 'adversary--missing', quantity: 1, reserve: false });
  assert.equal(battleBudget(scene, catalogue).complete, false);
});

test('passing the spotlight clears turn marks and preserves damage and shared counters', () => {
  const scene = newEncounter();
  scene.adversaries = [{ id: 1, cardId: 'adversary--scout', quantity: 1, reserve: false }];
  const run = startEncounter(scene);
  run.spotlight = 'gm';
  Object.assign(run.actors[0], { hp: 2, stress: 1, spotlights: 2 });
  run.pools.push({ id: 1, name: 'Supply', value: 3 });

  passSpotlight(run);

  assert.equal(run.spotlight, 'players');
  const { hp, stress, spotlights } = run.actors[0];
  assert.deepEqual({ hp, stress, spotlights }, { hp: 2, stress: 1, spotlights: 0 });
  assert.equal(run.pools[0].value, 3);
});

test('bilingual catalogue search ranks title matches and resolves a shared section anchor', () => {
  const records = [
    {
      id: 'rule--field-notes', category: 'rules', kind: 'rule', title: 'Field Notes', titleFr: 'Carnet de terrain',
      body: '## River Crossing\n\nCheck the current.',
      bodyFr: '## Traversée de la rivière\n\nVérifiez le courant.',
    },
    {
      id: 'rule--trail-log', category: 'rules', kind: 'rule', title: 'Trail Log', titleFr: 'Journal de piste',
      body: 'See the Field Notes for advice.', bodyFr: 'Consultez le Carnet de terrain.',
    },
  ];
  const catalogue = createCatalogueIndex();
  const localization = createFrenchLocalization(new Map(), {}, {}, {});
  const { details } = assembleCatalogue(records, {
    localization, validArt: new Map(), memberships: new Map(), addEntry: catalogue.addEntry,
  });
  const { metadata, index } = catalogue.index();
  const find = prepareFind(metadata, index.toJSON());

  assert.equal(find('Field Notes')[0], 'rule--field-notes');
  assert.equal(find('Carnet de terrain')[0], 'rule--field-notes');
  assert.equal(find('notes advice')[0], 'rule--trail-log');
  for (const [locale, query] of [['en', 'River Crossing'], ['fr', 'TRAVERSEE DE LA RIVIERE']]) {
    const [id] = find(query);
    const result = catalogue.searchRows.find((row) => row.id === id);
    assert.ok(result, query);
    assert.equal(searchDestination(result, locale), `/${locale}/rules/?entry=rule--field-notes#river-crossing`);
    assert.match(details[locale]['rule--field-notes'].bodyHtml, /id="river-crossing"/u);
  }
});
