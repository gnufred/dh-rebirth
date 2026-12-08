import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readPlan, writePlan } from '../../src/lib/character-builder/plan-file.js';
import { newPlan } from '../../src/lib/character-builder/plan.js';
import { origin, shots, verifyArtwork } from './helpers.mjs';

const pageUrl = `${origin}/en/tools/character-builder/`;
const displayName = 'Ṛṣi Test Plan';
const portraitName = 'portrait.webp';
const portrait = {
  name: portraitName, mimeType: 'image/webp',
  buffer: await readFile('static/art/ancestry--aetheris-thumb.webp'),
};

async function downloadYaml(page) {
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save YAML', exact: true }).click();
  return await pending;
}

async function chooseCard(page, slot, title, mode = 'click') {
  const label = await slot.getAttribute('aria-label');
  await slot.click();
  const picker = page.getByRole('dialog', { name: label, exact: true });
  await picker.getByRole('searchbox').fill(title);
  const card = picker.getByRole('button', { name: new RegExp(`^${title}(?: |$)`, 'u') });
  if (mode === 'drag') await card.dragTo(picker.getByRole('group', { name: /^Drop card for/ }));
  else if (mode === 'preview') {
    await picker.getByRole('button', { name: `Details · ${title}` }).click();
    await picker.getByRole('heading', { name: title, exact: true }).waitFor();
    await picker.getByRole('button', { name: 'Use this card', exact: true }).click();
  } else if (mode === 'keyboard') await card.press('Enter');
  else await card.click();
  await picker.waitFor({ state: 'hidden' });
  assert.ok((await slot.textContent()).includes(title));
}

export async function verifyCharacterBuilder(page, profile) {
  await page.goto(`${origin}/en/`);
  await page.getByRole('link', { name: 'Character Builder', exact: true }).click();
  await page.waitForURL(pageUrl);
  const name = page.getByRole('textbox', { name: 'Character name', exact: true });
  const starting = page.getByRole('region', { name: 'Level 1 Character creation', exact: true });
  const startSlot = (label) => starting.getByRole('button', { name: label, exact: true });
  const level = (number) => page.getByRole('region', { name: `Level ${number}`, exact: true });
  const loadout = (section) => section.getByRole('region', { name: /^Vault loadout · Level \d+$/u });
  const loadoutSlot = (section, slot) => loadout(section).getByRole('button', { name: `Loadout slot ${slot}`, exact: true });
  assert.ok(await startSlot('Subclass foundation').isDisabled());
  await name.fill(displayName);
  await page.getByRole('textbox', { name: 'Campaign (optional)', exact: true }).fill('Northern Trail');
  await chooseCard(page, startSlot('Class'), 'Guardian');
  await chooseCard(page, startSlot('Primary weapon'), 'Quarterstaff');
  assert.ok(await startSlot('Secondary weapon').isDisabled());
  await chooseCard(page, startSlot('Class'), 'Warrior', profile === 'phone-light' ? 'keyboard' : 'drag');
  await chooseCard(page, startSlot('Secondary weapon'), 'Shortsword');
  await chooseCard(page, startSlot('Subclass foundation'), 'Call of the Brave', 'preview');
  await chooseCard(page, startSlot('Ancestry'), 'Aetheris');
  await chooseCard(page, startSlot('Second ancestry (optional)'), 'Human');
  await chooseCard(page, startSlot('Community'), 'Orderborne');
  assert.equal(await starting.getByRole('textbox', { name: /^(Description|Background|Party connections)$/u }).count(), 0);
  assert.equal(await page.getByRole('heading', { name: 'Feature choices', exact: true }).count(), 0);
  assert.equal(await page.getByText('Level notes', { exact: true }).count(), 0);
  await chooseCard(page, startSlot('Armor'), 'Gambeson Armor');
  await chooseCard(page, startSlot('Domain card 1'), 'Get Back Up');
  await chooseCard(page, startSlot('Domain card 2'), 'Not Good Enough');

  assert.equal(await page.getByRole('heading', { name: 'Vault loadout', exact: true }).count(), 10);
  assert.equal(await loadout(starting).getByRole('button', { name: /^Loadout slot [1-5]$/u }).count(), 5);
  const startingVault = loadout(starting).getByRole('list', { name: 'Vault', exact: true });
  await startingVault.getByText('Get Back Up', { exact: true }).waitFor();
  await chooseCard(page, loadoutSlot(starting, 1), 'Get Back Up');
  assert.equal(await startingVault.getByRole('listitem').count(), 1);
  await startingVault.getByText('Not Good Enough', { exact: true }).waitFor();
  assert.match(await loadoutSlot(level(2), 1).textContent(), /Choose a card/u);
  await loadoutSlot(starting, 1).click();
  const loadoutPicker = page.getByRole('dialog', { name: 'Loadout slot 1', exact: true });
  await loadoutPicker.getByRole('button', { name: /^Get Back Up\b/u, pressed: true }).waitFor();
  await page.keyboard.press('Escape');
  await loadoutPicker.waitFor({ state: 'hidden' });

  const trait = (label) => starting.getByRole('combobox', { name: label, exact: true });
  await trait('Instinct').selectOption('2');
  assert.ok(!(await trait('Agility').getByRole('option').allTextContents()).includes('+2'));
  await trait('Agility').selectOption('1');
  await starting.getByRole('textbox', { name: 'Experience 1 (+2)', exact: true }).fill('First student');
  await starting.getByRole('textbox', { name: 'Experience 2 (+2)', exact: true }).fill('Old rival');

  await page.getByRole('link', { name: 'Level 2', exact: true }).click();
  await level(2).getByRole('textbox', { name: 'New Experience (+2)', exact: true }).fill('First Aid');
  const advancementPicker = async (number) => {
    await level(number).getByRole('button', { name: 'Add advancement', exact: true }).click();
    return page.getByRole('dialog', { name: `Level ${number} advancements`, exact: true });
  };
  const apply = async (picker) => {
    await picker.getByRole('button', { name: 'Apply advancement', exact: true }).click();
    await picker.waitFor({ state: 'hidden' });
  };
  const traitsPicker = await advancementPicker(2);
  await traitsPicker.getByRole('button', { name: 'Improve two traits · Tier 2', exact: true }).click();
  const confirmTraits = traitsPicker.getByRole('button', { name: 'Apply advancement', exact: true });
  assert.ok(await confirmTraits.isDisabled());
  await traitsPicker.getByRole('button', { name: 'Agility', exact: true }).click();
  assert.ok(await confirmTraits.isDisabled());
  await traitsPicker.getByRole('button', { name: 'Instinct', exact: true }).click();
  await apply(traitsPicker);
  assert.match(await level(2).getByRole('button', { name: 'Edit advancement · Improve two traits' }).textContent(), /Agility · Instinct/u);

  await chooseCard(page, level(2).getByRole('button', { name: 'New domain card', exact: true }), 'Untouchable');
  await chooseCard(page, loadoutSlot(level(2), 1), 'Untouchable');
  const cardAdvance = await advancementPicker(2);
  await cardAdvance.getByRole('button', { name: 'Take an extra domain card · Card level 2 or lower', exact: true }).click();
  await chooseCard(page, cardAdvance.getByRole('button', { name: 'Extra domain card', exact: true }), 'A Soldier’s Bond');
  await apply(cardAdvance);

  const specialization = await advancementPicker(5);
  assert.ok(await specialization.getByRole('button', { name: 'Add a second class · Tier 3', exact: true }).isEnabled());
  assert.ok(await specialization.evaluate((dialog) => dialog.scrollWidth <= dialog.clientWidth + 1));
  if (shots) await page.screenshot({ path: `${shots}/${profile}-advancement-picker.png` });
  await specialization.getByRole('button', { name: 'Upgrade a subclass · Tier 3', exact: true }).click();
  await specialization.getByText('Rise to the Challenge', { exact: true }).waitFor();
  await apply(specialization);
  await level(5).getByText('Rise to the Challenge', { exact: true }).waitFor();
  const remaining = await advancementPicker(5);
  assert.equal(await remaining.getByRole('button', { name: /Raise Proficiency/u }).count(), 0);
  await page.keyboard.press('Escape');
  await remaining.waitFor({ state: 'hidden' });

  const proficiency = await advancementPicker(6);
  await proficiency.getByRole('button', { name: 'Raise Proficiency · Tier 3', exact: true }).click();
  await apply(proficiency);
  await level(6).getByText('Both picks used', { exact: true }).waitFor();
  assert.equal(await level(6).getByRole('button', { name: 'Add advancement', exact: true }).count(), 0);

  const mastery = await advancementPicker(8);
  await mastery.getByRole('button', { name: 'Upgrade a subclass · Tier 4', exact: true }).click();
  await apply(mastery);
  await level(8).getByText('Camaraderie', { exact: true }).waitFor();

  const domainSlot = level(8).getByRole('button', { name: 'New domain card', exact: true });
  await chooseCard(page, domainSlot, 'Blade-Touched');
  await domainSlot.click();
  const domainPicker = page.getByRole('dialog', { name: 'New domain card', exact: true });
  const selectedCard = domainPicker.getByRole('button', { name: /^Blade-Touched\b/u, pressed: true });
  assert.ok(await selectedCard.evaluate((card) => {
    const results = card.closest('.picker-results');
    const panel = results.getBoundingClientRect();
    const bounds = card.getBoundingClientRect();
    return results.scrollTop > 0 && bounds.top >= panel.top - 2 && bounds.bottom <= panel.bottom + 2;
  }), 'Reopening the picker scrolls the selected card into view');
  await page.keyboard.press('Escape');
  await domainPicker.waitFor({ state: 'hidden' });

  await chooseCard(page, loadoutSlot(level(8), 1), 'Blade-Touched');
  await level(8).getByRole('button', { name: 'Remove · New domain card', exact: true }).click();
  assert.match(await loadoutSlot(level(8), 1).textContent(), /Blade-Touched.*Unavailable for this loadout/su);

  await level(7).getByRole('button', { name: 'New domain card', exact: true }).click();
  assert.equal(await domainPicker.getByRole('group', { name: 'All eligible cards', exact: true }).evaluate((results) => results.scrollTop), 0);
  await page.keyboard.press('Escape');
  await domainPicker.waitFor({ state: 'hidden' });

  const pickImage = page.waitForEvent('filechooser');
  await starting.getByRole('button', { name: 'Choose image', exact: true }).click();
  await (await pickImage).setFiles(portrait);
  const image = starting.getByRole('img', { name: 'Character portrait', exact: true });
  await verifyArtwork(image, 'Attached portrait');
  await page.reload();
  await verifyArtwork(image, 'Attached portrait after reload');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  if (shots) await page.screenshot({ path: `${shots}/${profile}-character-builder.png` });

  await page.context().setOffline(true);
  let planFile;
  try {
    const file = await downloadYaml(page);
    assert.equal(file.suggestedFilename(), 'Ṛṣi-Test-Plan.yaml');
    planFile = { name: file.suggestedFilename(), mimeType: 'application/yaml', buffer: await readFile(await file.path()) };
    const saved = readPlan(planFile.buffer.toString());
    assert.equal(saved.name, displayName);
    assert.equal(saved.campaign, 'Northern Trail');
    assert.equal(saved.portrait, portraitName);
    assert.equal(saved.level1.subclass, 'subclass--call-of-the-brave');
    assert.equal(saved.level1.primaryWeapon, 'weapon--quarterstaff');
    assert.equal(saved.level1.secondaryWeapon, 'weapon--shortsword');
    assert.equal(saved.level1.loadout[0], 'domain-card--get-back-up');
    assert.equal(saved.levels[2].loadout[0], 'domain-card--untouchable');
    assert.equal(saved.levels[2].advancements[1].card, 'domain-card--a-soldiers-bond');
    assert.equal(saved.levels[8].advancements[0].subclass, 'subclass--call-of-the-brave');
    assert.equal(saved.levels[8].domainCard, '');
    assert.equal(saved.levels[8].loadout[0], 'domain-card--blade-touched');
    const open = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Open YAML', exact: true }).click();
    await (await open).setFiles([planFile, portrait]);
    await page.getByRole('status').filter({ hasText: 'Plan loaded.' }).waitFor();
    assert.ok(await startSlot('Secondary weapon').isEnabled());
    assert.match(await startSlot('Secondary weapon').textContent(), /Shortsword/u);
    assert.match(await loadoutSlot(level(2), 1).textContent(), /Untouchable/u);
    await verifyArtwork(image, 'Reopened portrait');
  } finally {
    await page.context().setOffline(false);
  }
  await page.reload();
  await verifyArtwork(image, 'Imported portrait after reload');
  assert.equal(await name.inputValue(), displayName);
  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await page.getByRole('heading', { name: 'Créateur de personnages', exact: true }).waitFor();
  assert.equal(await page.getByRole('textbox', { name: 'Nom du personnage', exact: true }).inputValue(), displayName);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}

function fixture(name, characterClass, reference = '') {
  const plan = newPlan();
  plan.name = name;
  plan.portrait = reference;
  plan.level1.class = characterClass;
  return plan;
}

function yamlFile(name, plan) {
  return { name, mimeType: 'application/yaml', buffer: Buffer.from(writePlan(plan)) };
}

export async function verifyNativeSave(page) {
  const name = 'Native Scout';
  const original = 'native-scout.yaml';
  const destination = 'Scout copy.yml';
  await page.goto(pageUrl);
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Open YAML', exact: true }).click();
  await (await chooser).setFiles(yamlFile(original, fixture(name, 'class--ranger')));
  const tab = page.getByRole('tab', { name, exact: true });
  await tab.waitFor();
  await page.getByRole('textbox', { name: 'Pronouns', exact: true }).fill('they/them');

  await page.evaluate(async (destination) => {
    const directory = await navigator.storage.getDirectory();
    const file = await directory.getFileHandle(destination, { create: true });
    const state = window.planSaveTest = { mode: 'cancel' };
    window.showSaveFilePicker = async (options) => {
      state.options = options;
      state.activated = navigator.userActivation.isActive;
      if (state.mode === 'cancel') throw new DOMException('Dismissed', 'AbortError');
      if (state.mode === 'blocked') throw new DOMException('Unavailable in this frame', 'SecurityError');
      return file;
    };
  }, destination);

  const save = page.getByRole('button', { name: 'Save YAML', exact: true });
  await save.click();
  const { options, activated } = await page.evaluate(() => window.planSaveTest);
  assert.equal(activated, true);
  assert.equal(options.suggestedName, original);
  assert.deepEqual(options.types[0].accept, { 'application/yaml': ['.yaml', '.yml'] });
  assert.equal(await tab.getAttribute('aria-describedby'), 'party-unsaved');

  await page.evaluate(() => { window.planSaveTest.mode = 'save'; });
  await save.click();
  await page.getByRole('status').filter({ hasText: 'YAML saved.' }).waitFor();
  const yaml = await page.evaluate(async (destination) => {
    const directory = await navigator.storage.getDirectory();
    const handle = await directory.getFileHandle(destination);
    const file = await handle.getFile();
    return await file.text();
  }, destination);
  assert.equal(readPlan(yaml).pronouns, 'they/them');
  assert.equal(await tab.getAttribute('aria-describedby'), null);

  await page.evaluate(() => { window.planSaveTest.mode = 'blocked'; });
  const downloaded = await downloadYaml(page);
  assert.equal(downloaded.suggestedFilename(), destination);
  assert.deepEqual(readPlan(await readFile(await downloaded.path(), 'utf8')), readPlan(yaml));
}

export async function verifyPartyTabs(page) {
  const draft = fixture('Earlier plan', 'class--warrior');
  await page.goto(pageUrl);
  await page.evaluate((plan) => {
    plan.level1.description = 'Earlier description';
    plan.level1.features = { 'orderborne-value-1': 'Discipline' };
    localStorage.setItem('dh-rebirth-character-draft', JSON.stringify({ plan, saved: JSON.stringify(plan) }));
  }, draft);
  await page.reload();

  const tab = (name) => page.getByRole('tab', { name, exact: true });
  const nameInput = page.getByRole('textbox', { name: 'Character name', exact: true });
  const close = page.getByRole('button', { name: 'Close character tab', exact: true });
  const status = page.getByRole('status');
  await tab(draft.name).waitFor();
  assert.equal(await tab(draft.name).getAttribute('aria-describedby'), null, 'Earlier saved plans open without a pending edit');
  const open = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Open YAML', exact: true }).click();
  await (await open).setFiles([
    yamlFile('the-guardian.yaml', fixture('Shield Bearer', 'class--guardian')),
    { name: 'broken.yaml', mimeType: 'application/yaml', buffer: Buffer.from('version: 99') },
    yamlFile('the-wizard.yaml', fixture('Star Reader', 'class--wizard')),
  ]);
  await status.filter({ hasText: '2 character plans loaded. Could not open broken.yaml.' }).waitFor();
  assert.equal(await page.getByRole('tab').count(), 3);
  assert.equal(await tab('Shield Bearer').getAttribute('aria-selected'), 'true');
  await tab('Shield Bearer').press('ArrowRight');
  assert.equal(await tab('Star Reader').getAttribute('aria-selected'), 'true');
  await page.getByRole('textbox', { name: 'Pronouns', exact: true }).fill('they/them');
  await tab(draft.name).click();
  assert.equal(await nameInput.inputValue(), draft.name);

  const directory = await mkdtemp(join(tmpdir(), 'dh-party-'));
  try {
    for (const [folder, name, card, art] of [
      ['ember', 'Ember', 'class--assassin', 'static/art/ancestry--aetheris-thumb.webp'],
      ['river', 'River', 'class--ranger', 'static/art/ancestry--aetheris.webp'],
    ]) {
      await mkdir(join(directory, folder, 'portraits'), { recursive: true });
      await writeFile(join(directory, folder, 'plan.yaml'), writePlan(fixture(name, card, 'portraits/shared.webp')));
      await writeFile(join(directory, folder, 'portraits/shared.webp'), await readFile(art));
    }

    await page.context().setOffline(true);
    try {
      const folderPicker = page.waitForEvent('filechooser');
      await page.getByRole('button', { name: 'Open folder', exact: true }).click();
      await (await folderPicker).setFiles(directory);
      await status.filter({ hasText: '2 character plans loaded.' }).waitFor();
      const image = page.getByRole('img', { name: 'Character portrait', exact: true });
      for (const [name, width] of [['Ember', 132], ['River', 620]]) {
        await tab(name).click();
        await verifyArtwork(image, `${name} portrait from a relative path`);
        assert.equal(await image.evaluate((img) => img.naturalWidth), width);
      }

      await tab('Star Reader').click();
      const file = await downloadYaml(page);
      assert.equal(file.suggestedFilename(), 'the-wizard.yaml');
      const yaml = readPlan(await readFile(await file.path(), 'utf8'));
      assert.equal(yaml.name, 'Star Reader');
      assert.equal(yaml.pronouns, 'they/them');
      assert.equal(yaml.level1.class, 'class--wizard');
    } finally {
      await page.context().setOffline(false);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }

  await page.reload();
  await tab('Star Reader').waitFor();
  assert.equal(await tab('Star Reader').getAttribute('aria-selected'), 'true');
  assert.equal(await page.getByRole('tab').count(), 5);
  await page.getByRole('button', { name: 'New character', exact: true }).click();
  await nameInput.fill('New recruit');
  page.once('dialog', (dialog) => dialog.dismiss());
  await close.click();
  assert.equal(await nameInput.inputValue(), 'New recruit');
  page.once('dialog', (dialog) => dialog.accept());
  await close.click();
  assert.equal(await tab('New recruit').count(), 0);
  assert.equal(await page.getByRole('tab').count(), 5);
  await tab(draft.name).click();
  assert.equal(await nameInput.inputValue(), draft.name);
}
