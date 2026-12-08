import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { newEncounter } from '../../src/lib/encounter-manager/encounter.js';
import { readEncounter, writeEncounter } from '../../src/lib/encounter-manager/encounter-file.js';
import { origin, shots } from './helpers.mjs';

const url = `${origin}/en/tools/encounter-manager/`;
const readCounter = async (group) => (await group.getByRole('status').textContent()).replace(/\s+/gu, '');

async function chooseCard(page, label, title, facet) {
  await page.getByRole('button', { name: label, exact: true }).click();
  const picker = page.getByRole('dialog', { name: label, exact: true });
  if (facet) await picker.getByRole('combobox', { name: facet.label, exact: true }).selectOption(facet.value);
  await picker.getByRole('searchbox').fill(title);
  await picker.getByRole('button', { name: new RegExp(`^${title} `, 'u') }).click();
  await picker.waitFor({ state: 'hidden' });
}

async function openYaml(page, file) {
  const selection = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Open YAML', exact: true }).click();
  await (await selection).setFiles(file);
  await page.getByText('Encounter loaded.', { exact: true }).waitFor();
}

export async function verifyEncounterManager(page, profile) {
  await page.goto(`${origin}/en/`);
  await page.getByRole('link', { name: 'Encounter Manager', exact: true }).click();
  await page.waitForURL(url);
  const button = (name) => page.getByRole('button', { name, exact: true });
  const budget = page.getByRole('region', { name: 'Battle Points', exact: true });
  await budget.getByText('0 / 14 Battle Points', { exact: true }).waitFor();
  await button('Try Raging River').click();
  await budget.getByText('2 / 15 Battle Points', { exact: true }).waitFor();
  await chooseCard(page, 'Add adversary', 'Mechanorb', { label: 'Role', value: 'standard' });
  const quantity = page.getByRole('spinbutton', { name: 'Quantity · Mechanorb', exact: true });
  await quantity.fill('2');
  await quantity.press('Tab');
  await budget.getByText('6 / 15 Battle Points', { exact: true }).waitFor();
  await chooseCard(page, 'Add environment', 'Ambushed', { label: 'Type', value: 'event' });
  const environments = page.getByRole('region', { name: 'Environments', exact: true });
  await environments.getByText('Special (see “Relative Strength”)', { exact: false }).waitFor();
  await button('Stat block · Ambushed').click();
  const environment = page.getByRole('dialog', { name: 'Ambushed', exact: true });
  await environment.getByRole('heading', { name: 'Relative Strength', exact: true }).waitFor();
  await page.keyboard.press('Escape');
  await environment.waitFor({ state: 'hidden' });
  if (shots) await page.screenshot({ path: `${shots}/${profile}-encounter-prepare.png` });

  await button('Run encounter').click();
  const fear = page.getByRole('group', { name: 'Fear', exact: true });
  await button('Set starting Fear to 4').click();
  await button('Increase Fear').click();
  assert.equal(await readCounter(fear), '5/12');
  await button('GM takes spotlight').click();
  const first = page.getByRole('article', { name: 'Mechanorb #2', exact: true });
  const second = page.getByRole('article', { name: 'Mechanorb #3', exact: true });
  await first.getByRole('button', { name: 'Increase HP marked · Mechanorb #2', exact: true }).click();
  await first.getByRole('button', { name: 'Increase Spotlights this turn · Mechanorb #2', exact: true }).click();
  assert.equal(await readCounter(second.getByRole('group', { name: 'HP marked · Mechanorb #3', exact: true })), '0/4');
  await button('Back to players').click();
  assert.equal(await first.getByRole('group', { name: 'Spotlights this turn · Mechanorb #2', exact: true }).count(), 0);

  await button('Bring in · Glass Snake').click();
  await page.getByRole('article', { name: 'Glass Snake', exact: true }).waitFor();
  await page.getByText('What do I do now?', { exact: true }).click();
  await page.getByRole('rowheader', { name: 'Failure with Hope', exact: true }).waitFor();
  await page.getByText('What do I do now?', { exact: true }).click();
  const countdown = page.getByRole('group', { name: 'Cross the river remaining', exact: true });
  await button('Start · Cross the river').click();
  for (let tick = 0; tick < 4; tick++) await countdown.getByRole('button', { name: /^Decrease/u }).click();
  await page.getByText('Ready to resolve', { exact: true }).waitFor();
  if (profile === 'phone-light') {
    assert.ok(await fear.evaluate((control) => {
      const { top, bottom } = control.getBoundingClientRect();
      return top >= document.querySelector('.masthead').getBoundingClientRect().bottom - 1 && bottom <= innerHeight;
    }), 'Fear stays visible after scrolling to the countdown on a phone');
  }

  const pools = page.getByRole('group', { name: 'Shared scene pools', exact: true });
  await pools.getByRole('button', { name: 'Add pool', exact: true }).click();
  await pools.getByRole('textbox', { name: 'Name', exact: true }).fill('Mechanorb Pool');
  await button('Increase Mechanorb Pool').click();
  await chooseCard(page, 'Add reinforcement', 'Mountain Troll', { label: 'Role', value: 'solo' });
  const troll = page.getByRole('article', { name: 'Mountain Troll', exact: true });
  await troll.getByText('Stats and Evolution', { exact: true }).click();
  await troll.getByRole('checkbox', { name: 'Evolution used this scene', exact: true }).check();
  const difficulty = troll.getByRole('spinbutton', { name: 'Difficulty', exact: true });
  await difficulty.fill('15');
  await difficulty.press('Tab');
  await troll.getByText('15', { exact: true }).waitFor();
  const tokens = troll.getByRole('group', { name: 'Card tokens', exact: true });
  await tokens.getByRole('button', { name: 'Add token', exact: true }).click();
  await tokens.getByRole('textbox', { name: 'Name', exact: true }).fill('Windup');
  await tokens.getByRole('button', { name: 'Increase Windup', exact: true }).click();

  await page.reload();
  await page.getByText('Ready to resolve', { exact: true }).waitFor();
  assert.equal(await readCounter(fear), '5/12');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  if (shots) await page.screenshot({ path: `${shots}/${profile}-encounter-run.png` });

  await page.context().setOffline(true);
  let exported;
  try {
    const pending = page.waitForEvent('download');
    await button('Save YAML').click();
    const file = await pending;
    exported = { name: file.suggestedFilename(), mimeType: 'application/yaml', buffer: await readFile(await file.path()) };
    const saved = readEncounter(exported.buffer.toString());
    assert.equal(saved.adversaries.length, 2);
    assert.equal(saved.adversaries.find(({ cardId }) => cardId === 'adversary--glass-snake').reserve, true);
    assert.equal(saved.run.actors.find(({ cardId }) => cardId === 'adversary--glass-snake').status, 'active');
    assert.equal(saved.run.actors.find(({ cardId }) => cardId === 'adversary--mechanorb').hp, 1);
    assert.equal(saved.run.actors.find(({ cardId }) => cardId === 'adversary--mountain-troll').stats.difficulty, 15);
    assert.equal(saved.run.actors.find(({ cardId }) => cardId === 'adversary--mountain-troll').evolved, true);
    assert.deepEqual(saved.run.actors.find(({ cardId }) => cardId === 'adversary--mountain-troll').tokens,
      [{ id: 1, name: 'Windup', value: 1 }]);
    assert.equal(saved.run.countdowns[0].remaining, 0);
    assert.equal(saved.run.pools[0].value, 1);

    const environmentOnly = { ...newEncounter(), name: 'River crossing', environments: ['environment--raging-river'] };
    await openYaml(page, { name: 'river-crossing.yaml', mimeType: 'application/yaml', buffer: Buffer.from(writeEncounter(environmentOnly)) });
    await button('Run encounter').click();
    await page.getByRole('heading', { name: 'River crossing', exact: true }).waitFor();
    await page.getByText('No adversaries added.', { exact: true }).waitFor();
    assert.equal(await readCounter(fear), '5/12');
    await openYaml(page, exported);
    await page.getByText('Ready to resolve', { exact: true }).waitFor();
    await troll.getByText('15', { exact: true }).waitFor();
  } finally {
    await page.context().setOffline(false);
  }

  if (profile === 'laptop-dark') {
    await page.evaluate(() => {
      window.showSaveFilePicker = async (options) => ({
        name: 'Encounter copy.yaml',
        async createWritable() {
          return {
            async write(yaml) { window.encounterNativeSave = { options, yaml }; },
            async close() {},
          };
        },
      });
    });
    await button('Save YAML').click();
    await page.getByText('YAML saved.', { exact: true }).waitFor();
    const saved = await page.evaluate(() => window.encounterNativeSave);
    assert.equal(saved.options.id, 'dh-rebirth-encounters');
    assert.equal(saved.options.suggestedName, exported.name);
    assert.deepEqual(readEncounter(saved.yaml), readEncounter(exported.buffer.toString()));
  }

  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await page.waitForURL(`${origin}/fr/tools/encounter-manager/`);
  await page.getByRole('heading', { name: 'Gestion des rencontres', exact: true }).waitFor();
  const frenchFear = page.getByRole('group', { name: 'Peur', exact: true });
  assert.equal(await readCounter(frenchFear), '5/12');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}
