import assert from 'node:assert/strict';
import { libraryUrl } from '../../src/lib/library.js';
import { origin, shots, verifyArtwork } from './helpers.mjs';

export async function verifyLibrary(page, profile) {
  await page.goto(origin + libraryUrl('en'));
  const shelf = page.locator('.shelf');
  assert.equal(await shelf.locator('.volume').count(), 2);
  await verifyArtwork(shelf.locator('img').first(), profile + ' Library cover');
  await shelf.getByRole('link', { name: /Core rules/ }).click();
  await page.getByRole('heading', { name: 'Core rules', exact: true }).waitFor();
  await page.locator('.book-contents').getByRole('link', { name: 'Play a scene', exact: true }).click();
  await page.locator('.chapter-topics').getByRole('link', { name: 'Action Roll Overview', exact: true }).click();
  const chapter = 'playing-an-adventure';
  const action = 'rule--action-roll-overview';
  await page.waitForURL(origin + libraryUrl('en', 'core', chapter, action));
  await page.getByRole('heading', { name: 'Action Roll Overview', exact: true }).waitFor();
  assert.equal(await page.locator('.reading-pane').getByRole('link', { name: 'Official SRD' }).getAttribute('href'), 'https://www.daggerheart.com/srd/');

  await page.locator('.reading-pane').getByRole('heading', { name: 'Action Roll Overview', exact: true }).click();
  await page.keyboard.press('ArrowRight');
  await page.waitForURL(origin + libraryUrl('en', 'core', chapter, 'rule--hope'));
  await page.keyboard.press('ArrowLeft');
  await page.waitForURL(origin + libraryUrl('en', 'core', chapter, action));
  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await page.waitForURL(origin + libraryUrl('fr', 'core', chapter, action));
  await page.locator('.reading-pane article').waitFor();
  assert.equal(await page.locator('html').getAttribute('lang'), 'fr');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), profile + ' Library page overflow');
  if (shots) await page.screenshot({ path: shots + '/' + profile + '-library.png' });

  await page.goto(origin + libraryUrl('en', 'hope-and-fear', 'transformations', 'transformation-options'));
  const transformations = page.locator('.library-collection');
  await transformations.getByRole('link', { name: 'Demigod', exact: true }).waitFor();
  assert.equal(await transformations.getByRole('link').count(), 6);
}

export async function verifyShortcutReference(page, profile) {
  await page.goto(`${origin}/en/`);
  const nav = page.getByRole('navigation', { name: 'Reference index' });
  const shortcuts = nav.getByRole('link', { name: 'Keyboard shortcuts', exact: true });
  assert.equal(await shortcuts.evaluate((link) => link.parentElement.querySelector('h2').textContent), 'Resources');
  await shortcuts.click();
  await page.waitForURL('**/en/keyboard-shortcuts/');
  await page.getByRole('heading', { name: 'Keyboard shortcuts', level: 1 }).waitFor();
  assert.equal(await shortcuts.getAttribute('aria-current'), 'page');
  assert.equal(await nav.getByRole('link', { name: 'Dashboard', exact: true }).getAttribute('aria-current'), null);
  assert.equal(await page.getByText('Ctrl + /', { exact: true }).count(), 1);
  if (shots) await page.screenshot({ path: `${shots}/${profile}-keyboard-shortcuts.png` });

  await page.keyboard.press('Control+k');
  const search = page.getByRole('combobox', { name: 'Search the reference' });
  await search.waitFor();
  await page.keyboard.press('Escape');
  await search.waitFor({ state: 'hidden' });

  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await page.waitForURL('**/fr/keyboard-shortcuts/');
  await page.getByRole('heading', { name: 'Raccourcis clavier', level: 1 }).waitFor();
  assert.equal(await page.getByRole('link', { name: 'Raccourcis clavier', exact: true }).getAttribute('aria-current'), 'page');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${profile} shortcuts page overflow`);

  await page.goto(`${origin}/fr/characters/?kind=ancestry`);
  await page.locator('#category-results .result').first().waitFor();
  await page.keyboard.press('Control+/');
  await page.waitForURL('**/fr/keyboard-shortcuts/');
  await page.goBack();
  await page.waitForURL('**/fr/characters/?kind=ancestry');
  await page.getByRole('heading', { name: 'Options de personnage', level: 1 }).waitFor();
  await page.keyboard.press('Meta+/');
  await page.waitForURL('**/fr/keyboard-shortcuts/');
}
