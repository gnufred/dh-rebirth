import assert from 'node:assert/strict';
import { origin, shots, verifyArtwork } from './helpers.mjs';

async function dragFromBelowTable(page, card, slot) {
  await card.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  assert.ok(await slot.evaluate((element) => element.getBoundingClientRect().bottom < 0));
  const start = await card.boundingBox();
  const x = start.x + start.width / 2;
  await page.mouse.move(x, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(x, 65, { steps: 12 });
  await page.waitForFunction(() => window.scrollY === 0);
  const end = await slot.boundingBox();
  await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 8 });
  await page.mouse.up();
}

export async function verifyAncestryMixer(page, profile) {
  const phone = profile === 'phone-light';
  if (phone) await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${origin}/en/`);
  await page.getByRole('link', { name: 'Mix Ancestries', exact: true }).click();
  await page.waitForURL('**/en/tools/mix-ancestries/');
  const mix = page.getByRole('button', { name: 'Mix ancestries', exact: true });
  const filter = page.getByRole('searchbox', { name: 'Find an ancestry' });
  assert.equal(await mix.isDisabled(), true);
  if (shots) await page.screenshot({ path: `${shots}/${profile}-ancestry-table.png` });

  for (const [ancestry, slot] of [['Goblin', 'First ancestry'], ['Orc', 'Second ancestry']]) {
    await filter.fill(phone ? '' : ancestry);
    const card = page.getByRole('button', { name: ancestry, exact: true });
    const target = page.getByRole('group', { name: slot });
    if (phone && ancestry === 'Goblin') await dragFromBelowTable(page, card, target);
    else if (phone) await card.click();
    else await card.dragTo(target);
    assert.equal(await card.getAttribute('aria-pressed'), 'true');
  }

  if (phone) {
    assert.ok(await mix.evaluate((button) => {
      const { top, bottom } = button.getBoundingClientRect();
      return top >= document.querySelector('.masthead').getBoundingClientRect().bottom && bottom <= innerHeight;
    }), 'The mixer controls are visible after selecting a card deep in the collection');
    await filter.fill('Orc');
  }

  await page.getByRole('button', { name: 'Remove Orc' }).click();
  assert.equal(await mix.isDisabled(), true);
  const orc = page.getByRole('button', { name: 'Orc', exact: true });
  await orc.focus();
  await orc.press('Enter');
  assert.equal(await mix.isEnabled(), true);
  await mix.click();
  const heading = page.getByRole('heading', { name: 'Goblin × Orc' });
  await heading.waitFor();
  assert.equal(await heading.evaluate((element) => document.activeElement === element), true);
  await verifyArtwork(page.locator('.mixed-art > img'), 'Goblin × Orc portrait');

  const surefooted = page.getByRole('radio', { name: 'Goblin Surefooted' });
  const tusks = page.getByRole('radio', { name: 'Orc Tusks' });
  await surefooted.check();
  await tusks.check();
  assert.equal(await page.getByRole('status').textContent(), '2/2 selected');
  await page.getByRole('radio', { name: 'Orc Sturdy' }).check();
  assert.equal(await tusks.isChecked(), false);
  await page.getByRole('radio', { name: 'Goblin Danger Sense' }).check();
  assert.equal(await surefooted.isChecked(), false);
  assert.equal(await page.getByRole('status').textContent(), '2/2 selected');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  if (shots) await page.screenshot({ path: `${shots}/${profile}-ancestry-mixer.png` });

  await page.getByRole('button', { name: 'Edit mix' }).click();
  assert.equal(await mix.isEnabled(), true);
  await page.reload();
  assert.equal(await mix.isDisabled(), true);
  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await page.waitForURL('**/fr/tools/mix-ancestries/');
  await page.getByRole('heading', { name: 'Mélanger les ascendances', exact: true }).waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'), 'fr');
  const frenchFilter = page.getByRole('searchbox', { name: 'Rechercher une ascendance' });
  for (const name of ['Gobelin', 'Orc']) {
    await frenchFilter.fill(name);
    await page.getByRole('button', { name, exact: true }).click();
  }
  await page.getByRole('button', { name: 'Mélanger', exact: true }).click();
  await page.getByRole('heading', { name: 'Gobelin × Orc', exact: true }).waitFor();
  await page.getByRole('radio', { name: 'Orc Robuste', exact: true }).check();
  await page.getByRole('radio', { name: 'Gobelin Sens du danger', exact: true }).check();
  assert.equal(await page.getByRole('status').textContent(), '2/2 sélectionnées');
  await page.getByRole('link', { name: 'Règle des ascendances mixtes' }).click();
  await page.getByRole('heading', { name: 'Ascendances mixtes', exact: true }).waitFor();
  await page.getByText('Avec votre MJ, prenez la première aptitude', { exact: false }).waitFor();
}
