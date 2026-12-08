import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { groupAdvancements, previewAdvancement } from '../src/lib/character-builder/advancement-edit.js';
import { planLoadout } from '../src/lib/character-builder/loadout.js';
import { newAdvancement, newPlan, tierForLevel, traitChoices } from '../src/lib/character-builder/plan.js';
import { readPlan, writePlan } from '../src/lib/character-builder/plan-file.js';
import { findPortrait } from '../src/lib/character-builder/portrait-files.js';
import { indexBuildCards, planProgression } from '../src/lib/character-builder/progression.js';

const cards = JSON.parse(readFileSync('src/lib/generated/character-builder.json', 'utf8'));
const catalogue = indexBuildCards(cards.en);
const make = (type, tier, choices) => Object.assign(newAdvancement(type, tier), choices);

function warrior() {
  const plan = newPlan();
  Object.assign(plan.level1, {
    class: 'class--warrior', subclass: 'subclass--call-of-the-brave',
    domainCards: ['domain-card--get-back-up', 'domain-card--not-good-enough'],
  });
  return plan;
}

test('planner uses canonical, localized catalogue cards and includes the released classes', () => {
  assert.equal(catalogue.ofKind('class').length, 13);
  const classCard = cards.fr.find(({ id }) => id === 'class--warrior');
  assert.deepEqual(classCard.meta.domains, ['blade', 'bone']);
  assert.equal(classCard.classItems.length, 2);
  const subclass = catalogue.all.get('subclass--call-of-the-brave');
  assert.deepEqual(subclass.features.specialization, ['Rise to the Challenge']);
  assert.deepEqual(subclass.features.mastery, ['Camaraderie']);
  assert.equal(catalogue.all.get('weapon--quarterstaff').meta.burden, 'Two-Handed');
  assert.ok(catalogue.primaryWeapons.some(({ id }) => id === 'equipment--light-frame-wheelchair'));
});

test('YAML round-trips partial plans, paths, accented text, and empty earlier slots', () => {
  const plan = warrior();
  Object.assign(plan, { name: 'Ṛṣi', portrait: 'portraits/rishi.webp' });
  plan.level1.traits.Knowledge = -1;
  plan.level1.traits.Presence = 0;
  plan.levels[3].advancements[1] = make('evasion', 2);
  const yaml = writePlan(plan);
  assert.match(yaml, /portrait: portraits\/rishi\.webp/u);
  assert.doesNotMatch(yaml, /["']?10["']?:/u);
  assert.deepEqual(readPlan(yaml), plan);
  assert.deepEqual(readPlan(writePlan(newPlan())), newPlan());
  for (const bad of ['version: 2', 'version: 1\nversion: 1', 'version: 1\nlevels: []', 'version: 1\nname: !!foo a', 'version: 1\na: &ref test\nname: *ref']) {
    assert.throws(() => readPlan(bad));
  }
});

test('portrait references use each YAML file’s folder and reject ambiguous loose files', () => {
  const first = { name: 'portrait.webp', webkitRelativePath: 'party/first/portraits/portrait.webp' };
  const second = { name: 'portrait.webp', webkitRelativePath: 'party/second/portraits/portrait.webp' };
  const planFile = { name: 'build.yaml', webkitRelativePath: 'party/second/build.yaml' };
  assert.equal(findPortrait('portraits/portrait.webp', planFile, [first, second]), second);
  assert.equal(findPortrait('../first/portraits/portrait.webp', planFile, [first, second]), first);
  assert.equal(findPortrait('portraits\\portrait.webp', { name: 'build.yaml' }, [first, second]), undefined);
  assert.equal(findPortrait('portraits\\portrait.webp', { name: 'build.yaml' }, [first]), first);
});

test('traits use the published modifier distribution and reset marks at tier achievements', () => {
  const plan = warrior();
  plan.level1.traits.Agility = 2;
  plan.level1.traits.Presence = 1;
  assert.deepEqual(traitChoices(plan.level1.traits, 'Strength'), [1, 0, -1]);
  plan.levels[2].advancements[0] = make('traits', 2, { traits: ['Agility', 'Instinct'] });
  plan.levels[3].advancements[0] = make('traits', 2, { traits: ['Agility', 'Strength'] });
  plan.levels[5].advancements[0] = make('traits', 2, { traits: ['Agility', 'Instinct'] });
  const { levels } = planProgression(plan, catalogue);
  assert.deepEqual(levels.filter(({ achievement }) => achievement).map(({ level }) => level), [2, 5, 8]);
  assert.deepEqual(Array.from({ length: 10 }, (_, index) => tierForLevel(index + 1)), [1, 2, 2, 2, 3, 3, 3, 4, 4, 4]);
  assert.equal(levels[1].advancements[0].invalid, 'chooseTraits');
  assert.equal(levels[3].advancements[0].invalid, '');
});

test('paired boxes, carried-forward boxes, and the extra-card tier ceiling', () => {
  const plan = warrior();
  plan.levels[2].advancements = [make('stress', 2), make('stress', 2)];
  plan.levels[4].advancements[0] = make('stress', 2);
  plan.levels[5].advancements[0] = make('domainCard', 2, { card: 'domain-card--vitality' });
  plan.levels[6].advancements = [make('proficiency', 3), make('evasion', 2)];
  plan.levels[8].advancements[0] = make('domainCard', 3);
  const { levels } = planProgression(plan, catalogue);
  assert.equal(levels[2].advancements[0].invalid, 'advancementUnavailable');
  assert.equal(levels[3].advancements[0].domainCard.invalid, true);
  assert.equal(Math.max(...levels[3].advancements[0].domainCard.options.map(({ meta }) => meta.level)), 4);
  assert.equal(levels[4].remaining, 0);
  assert.equal(levels[4].advancements[1].invalid, 'advancementUnavailable');
  assert.equal(Math.max(...levels[6].advancements[0].domainCard.options.map(({ meta }) => meta.level)), 7);
});

test('subclass order, multiclass lockout, and half-level card access', () => {
  const plan = warrior();
  plan.levels[5].advancements[0] = make('subclass', 3, { subclass: plan.level1.subclass });
  plan.levels[6].advancements[0] = make('multiclass', 3);
  plan.levels[8].advancements[0] = make('multiclass', 4, {
    class: 'class--rogue', subclass: 'subclass--syndicate', domain: 'midnight',
  });
  const { levels } = planProgression(plan, catalogue);
  assert.equal(levels[3].advancements[0].upgrade.stage, 'specialization');
  assert.equal(levels[4].advancements[0].invalid, 'advancementUnavailable');
  assert.equal(levels[6].advancements[0].invalid, '');
  const latest = levels.at(-1);
  assert.equal(Math.max(...latest.domainCard.options.filter(({ meta }) => meta.domain === 'midnight').map(({ meta }) => meta.level)), 5);
  assert.ok(!latest.advancements[0].options.some(({ type }) => type === 'subclass' || type === 'multiclass'));

  plan.levels[8].advancements[0] = make('subclass', 4, { subclass: plan.level1.subclass });
  assert.equal(planProgression(plan, catalogue).levels[6].advancements[0].upgrade.stage, 'mastery');
});

test('advancement choices require the underlying selections and incomplete choices grant nothing', () => {
  const plan = warrior();
  plan.levels[5].advancements = [make('multiclass', 3, { class: 'class--rogue', domain: 'midnight' }), make('evasion', 3)];
  const level = planProgression(plan, catalogue).levels[3];
  assert.equal(level.advancements[0].invalid, 'completeMulticlass');
  assert.equal(level.advancements[1].selected.type, 'evasion');
  assert.equal(level.remaining, 1);
  assert.ok(!level.domainCard.options.some(({ meta }) => meta.domain === 'midnight'));
  assert.ok(!level.advancements[0].options.some(({ type }) => type === 'experiences'));

  const blank = planProgression(newPlan(), catalogue).levels[3];
  assert.ok(!blank.advancements[0].options.some(({ type }) => ['multiclass', 'subclass', 'domainCard'].includes(type)));
});

test('permanent slot choices respect the twelve-slot cap and Vitality stays in the vault', () => {
  const plan = warrior();
  plan.level1.ancestry = 'ancestry--giant';
  plan.levels[2].advancements = [make('hitPoint', 2), make('hitPoint', 2)];
  plan.levels[5].advancements = [make('hitPoint', 3), make('hitPoint', 3)];
  plan.levels[5].domainCard = 'domain-card--vitality';
  plan.levels[8].advancements = [make('hitPoint', 4), make('hitPoint', 4)];
  plan.levels[8].exchange.from = 'domain-card--vitality';
  const progress = planProgression(plan, catalogue);
  const level = progress.levels[6];
  assert.equal(level.advancements[0].selected.type, 'hitPoint');
  assert.equal(level.advancements[1].invalid, 'advancementUnavailable');
  assert.ok(!level.advancements[1].options.some(({ type }) => type === 'hitPoint'));
  assert.equal(level.invalidExchange, true);
  assert.ok(progress.acquired.some(({ id }) => id === 'domain-card--vitality'));
});

test('loadouts are saved per level and reflect acquisitions and exchanges without changing saved picks', () => {
  const plan = warrior();
  const firstCard = plan.level1.domainCards[0];
  const otherCard = plan.level1.domainCards[1];
  const extraCard = 'domain-card--a-soldiers-bond';
  const gainedCard = 'domain-card--untouchable';
  const replacement = 'domain-card--deft-maneuvers';
  plan.level1.loadout[0] = firstCard;
  plan.levels[2].advancements[0] = make('domainCard', 2, { card: extraCard });
  plan.levels[2].domainCard = gainedCard;
  plan.levels[2].loadout[4] = gainedCard;
  plan.levels[3].exchange = { from: gainedCard, to: replacement };
  plan.levels[3].loadout[0] = gainedCard;

  const { starting, levels: [second, third] } = planProgression(plan, catalogue);
  const firstLoadout = planLoadout(starting.acquired, plan.level1.loadout);
  assert.deepEqual(firstLoadout.vault.map(({ id }) => id), [otherCard]);
  assert.deepEqual(firstLoadout.slots[1].options.map(({ id }) => id), [otherCard]);
  const secondLoadout = planLoadout(second.acquired, plan.levels[2].loadout);
  assert.equal(secondLoadout.count, 1);
  assert.deepEqual(secondLoadout.vault.map(({ id }) => id), [firstCard, otherCard, extraCard]);

  const thirdLoadout = planLoadout(third.acquired, plan.levels[3].loadout);
  assert.deepEqual(thirdLoadout.vault.map(({ id }) => id), [firstCard, otherCard, extraCard, replacement]);
  assert.equal(thirdLoadout.count, 0);
  assert.equal(thirdLoadout.slots[0].invalid, true);
  assert.equal(plan.levels[3].loadout[0], gainedCard);
  assert.deepEqual(readPlan(writePlan(plan)), plan);
});

test('loadouts exclude permanent vault cards and flag duplicate picks in imported plans', () => {
  const vitality = 'domain-card--vitality';
  const mastery = 'domain-card--master-of-the-craft';
  const resurrection = 'domain-card--resurrection';
  const plan = newPlan();
  plan.level1.class = 'class--bard';
  plan.levels[9].domainCard = mastery;
  plan.levels[10].exchange.from = mastery;
  const { levels } = planProgression(plan, catalogue);
  assert.equal(levels.at(-1).invalidExchange, true);
  assert.equal(levels.at(-1).acquired[0].id, mastery);

  const acquired = [vitality, mastery, resurrection].map((id) => catalogue.all.get(id));
  const view = planLoadout(acquired, [vitality, resurrection, resurrection, '', '']);
  assert.deepEqual(view.slots.map(({ invalid }) => invalid), [true, true, true, false, false]);
  assert.equal(view.count, 0);
  assert.deepEqual(view.vault, acquired);
  const corrected = planLoadout(acquired, [resurrection, '', '', '', '']);
  assert.equal(corrected.count, 1);
  assert.deepEqual(corrected.slots[0].options.map(({ id }) => id), [resurrection]);
  assert.deepEqual(corrected.vault.map(({ id }) => id), [vitality, mastery]);
});

test('advancement editors group equivalent boxes and reserve other planned choices', () => {
  const plan = warrior();
  plan.levels[5].domainCard = 'domain-card--vitality';
  plan.levels[6].advancements[0] = make('evasion', 3);
  plan.levels[6].advancements[1] = make('traits', 3, { traits: ['Agility', 'Instinct'] });
  const progress = planProgression(plan, catalogue);
  const edit = (index, choice = newAdvancement(), level = 5) =>
    previewAdvancement(plan, catalogue, progress, { level, index }, choice);
  const groups = groupAdvancements(edit(0).options);
  assert.deepEqual(groups.find(({ type }) => type === 'evasion').choices.map(({ tier }) => tier), [2]);
  assert.deepEqual(groups.find(({ type }) => type === 'domainCard').choices.map(({ cardLimit }) => cardLimit), [5, 4]);
  assert.equal(groups.find(({ type }) => type === 'stress').usesLeft, 4);

  const duplicate = edit(0, make('domainCard', 3, { card: 'domain-card--vitality' }));
  assert.ok(!duplicate.domainCards.some(({ id }) => id === 'domain-card--vitality'));
  assert.equal(duplicate.conflict, 5);
  assert.equal(edit(0, make('traits', 2, { traits: ['Agility', 'Presence'] })).conflict, 6);

  const replacingFirst = edit(0, newAdvancement(), 6);
  assert.equal(replacingFirst.budget, 1);
  assert.ok(!replacingFirst.options.some(({ cost }) => cost === 2));
  assert.ok(!replacingFirst.view.availableTraits.includes('Agility'));
  assert.equal(plan.levels[5].advancements[0].type, '');
});

test('starting cards, alternate cards, and exchanges prevent duplicate acquisitions', () => {
  const plan = warrior();
  const one = plan.level1.domainCards[0];
  plan.levels[2].domainCard = 'domain-card--untouchable';
  plan.levels[3].domainCard = one;
  plan.levels[3].exchange = { from: one, to: 'domain-card--a-soldiers-bond' };
  let result = planProgression(plan, catalogue);
  assert.equal(result.levels[1].domainCard.invalid, true);
  assert.equal(result.levels[1].exchange.invalid, true);
  const replacement = result.levels[1].exchange.options[0].id;
  plan.levels[3].exchange.to = replacement;
  result = planProgression(plan, catalogue);
  assert.equal(result.levels[1].exchange.invalid, false);
  assert.ok(!result.acquired.some(({ id }) => id === one));
  assert.ok(result.acquired.some(({ id }) => id === replacement));
  assert.ok(result.levels[2].domainCard.options.some(({ id }) => id === one));
});

test('the Brawler advancement and School of Knowledge bonus card are available at the relevant levels', () => {
  const plan = newPlan();
  plan.level1.class = 'class--brawler';
  plan.level1.subclass = 'subclass--martial-artist';
  plan.levels[2].advancements[0] = make('comboDie', 2);
  const brawler = planProgression(plan, catalogue);
  assert.equal(brawler.levels[0].advancements[0].invalid, '');
  assert.ok(!brawler.levels[1].advancements[0].options.some(({ type }) => type === 'comboDie'));

  plan.level1.class = 'class--wizard';
  plan.level1.subclass = 'subclass--school-of-knowledge';
  plan.levels[5].advancements[0] = make('subclass', 3, { subclass: plan.level1.subclass });
  const wizard = planProgression(plan, catalogue);
  assert.equal(wizard.starting.bonusCards.length, 1);
  assert.equal(wizard.levels[3].bonusCards.length, 1);
});
