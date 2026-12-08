import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { battleBudget, finishEncounter, groupActors, newEncounter, passSpotlight, riverEncounter, startEncounter } from '../src/lib/encounter-manager/encounter.js';
import { readEncounter, writeEncounter } from '../src/lib/encounter-manager/encounter-file.js';
import { encounterText } from '../src/lib/encounter-manager/text.js';

const cards = JSON.parse(readFileSync('src/lib/generated/encounter-manager.json', 'utf8'));
const catalogue = new Map(cards.en.map((card) => [card.id, card]));

function adversary(role) {
  return cards.en.find((card) => card.kind === 'adversary' && card.meta.role === role && card.meta.tier === 1).id;
}

function add(scene, cardId, quantity = 1, reserve = false) {
  scene.adversaries.push({ id: scene.adversaries.length + 1, cardId, quantity, reserve });
  return scene;
}

test('encounter cards reuse both language catalogues and preserve special environment rules', () => {
  assert.deepEqual(new Set(cards.en.map(({ kind }) => kind)), new Set(['adversary', 'environment']));
  assert.deepEqual(cards.en.map(({ id }) => id).sort(), cards.fr.map(({ id }) => id).sort());
  assert.equal(catalogue.get('environment--ambushed').meta.difficultyRule, 'Special');
  assert.ok(catalogue.get('environment--raging-river').overview.some(({ label, text }) => label === 'Potential Adversaries' && text.includes('Glass Snake')));
  assert.ok(catalogue.get('adversary--mechanorb').overview.some(({ label }) => label === 'Motives & Tactics'));
});

test('Battle Points follow the four-PC base, published role costs, and adjustments', () => {
  const scene = newEncounter();
  assert.equal(battleBudget(scene, catalogue).budget, 14);
  for (const role of ['social', 'support', 'horde', 'ranged', 'skulk', 'standard', 'leader', 'bruiser', 'solo']) {
    add(scene, adversary(role));
  }
  add(scene, adversary('minion'), 4);
  assert.equal(battleBudget(scene, catalogue).total, 23);
  assert.equal(battleBudget(scene, catalogue).budget, 14);
  add(scene, adversary('solo'), 1, true);
  Object.assign(scene, { tier: 2, length: 'shorter', damage: 'die' });
  const shorter = battleBudget(scene, catalogue);
  assert.deepEqual(shorter.adjustments, [['shorter', -1], ['multipleSolos', -2], ['boostedDamage', -2], ['lowerTier', 1]]);
  assert.equal(shorter.budget, 10);
  assert.equal(shorter.opening, 23);
  assert.equal(shorter.reserves, 5);
  Object.assign(scene, { length: 'longer', damage: 'static' });
  assert.equal(battleBudget(scene, catalogue).budget, 13);
});

test('live rosters group Minions, track Hordes separately, and clear only turn markers when handing back', () => {
  const scene = add(add(add(newEncounter(), adversary('minion'), 3), adversary('minion'), 2, true), adversary('horde'), 2);
  const run = startEncounter(scene);
  assert.deepEqual(groupActors(run.actors, catalogue).map(({ positions }) => positions), [[0, 1, 2], [5], [6]]);
  assert.deepEqual(groupActors(run.actors, catalogue, true).map(({ positions }) => positions), [[3, 4]]);
  Object.assign(run.actors[0], { hp: 1, spotlights: 2 });
  run.pools.push({ id: 1, name: 'Shared pool', value: 3 });
  run.spotlight = 'gm';
  passSpotlight(run);
  assert.equal(run.actors[0].spotlights, 0);
  assert.equal(run.actors[0].hp, 1);
  assert.equal(run.spotlight, 'players');
  assert.equal(run.pools[0].value, 3);
  finishEncounter(run);
  assert.equal(run.finished, true);
  assert.equal(run.pools[0].value, 0);
});

test('encounter YAML round-trips prep and live state independently of table Fear', () => {
  const scene = riverEncounter(encounterText('en').river);
  scene.name = 'Crépuscule';
  scene.run = startEncounter(scene);
  const [actor] = scene.run.actors;
  Object.assign(actor, { status: 'active', hp: 2, stress: 1, spotlights: 1, conditions: 'Vulnerable', evolved: true });
  actor.stats = { difficulty: 16, attackModifier: 0, standardAttack: 'Fangs · 2d8+2' };
  actor.tokens.push({ id: 1, name: 'Shards', value: 2 });
  scene.run.pools.push({ id: 1, name: 'Pool', value: 3 });
  scene.run.countdowns[0].remaining = 0;
  scene.run.spotlight = 'gm';
  assert.equal(scene.adversaries[0].reserve, true);
  assert.equal(Object.hasOwn(scene.countdowns[0], 'remaining'), false);
  assert.deepEqual(readEncounter(writeEncounter(scene)), scene);
  assert.doesNotMatch(writeEncounter(scene), /^fear:/mu);
  assert.deepEqual(readEncounter(writeEncounter(newEncounter())), newEncounter());
  for (const yaml of [
    'version: 1\nname: Character plan',
    'kind: dh-rebirth-encounter\nversion: 2',
    'kind: dh-rebirth-encounter\nversion: 1\npartySize: 0',
    'kind: dh-rebirth-encounter\nversion: 1\nenvironments: [invalid--test-entry]',
    'kind: dh-rebirth-encounter\nversion: 1\na: &ref test\nb: *ref',
  ]) assert.throws(() => readEncounter(yaml));
});
