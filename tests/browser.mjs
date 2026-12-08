import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { chromium } from 'playwright';
import { referenceCategories } from '../src/lib/catalogue.js';
import { appPath, origin, shots, verifyArtwork, verifyLeadingArtwork } from './browser/helpers.mjs';
import { measureSearch } from './browser/search.mjs';
import {
  verifyAutomaticResults,
  verifyDomainCards,
  verifyEntryLayout,
  verifyLevelFilter,
  verifyResultGallery,
  verifyResultKeyboard,
  verifyResultSelection,
  verifyTypeCards,
  verifyWeaponArtworkRecovery,
  verifyWeaponFilters,
} from './browser/catalogue.mjs';
import { verifyBestiaryCultures, verifyEnvironmentSceneGuides, verifyGuides } from './browser/guides.mjs';
import { verifyLibrary, verifyShortcutReference } from './browser/library-and-shortcuts.mjs';
import { verifyAncestryMixer } from './browser/ancestry-mixer.mjs';
import { verifyCharacterBuilder, verifyNativeSave, verifyPartyTabs } from './browser/character-builder.mjs';
import { verifyEncounterManager } from './browser/encounter-manager.mjs';

const server = process.env.DH_TEST_URL ? null : spawn(process.execPath, ['scripts/local-preview.mjs'], {
  env: { ...process.env, DH_PREVIEW_PORT: '4189' },
  stdio: ['ignore', 'ignore', 'inherit'],
});
const chrome = '/opt/google/chrome/chrome';
if (shots) mkdirSync(shots, { recursive: true });
let browser;

async function ready() {
  for (let attempt = 0; attempt < 30; attempt++) {
    try { if ((await fetch(`${origin}/en/`)).ok) return; }
    catch { /* The local preview may still be starting. */ }
    await new Promise((resolve) => setTimeout(resolve, 120));
  }
  throw new Error('The local build did not start');
}

try {
  await ready();
  browser = await chromium.launch({ executablePath: existsSync(chrome) ? chrome : undefined });
  const sizes = [
    { name: '2k-light', viewport: { width: 2560, height: 1440 }, colorScheme: 'light' },
    { name: 'laptop-dark', viewport: { width: 1366, height: 768 }, colorScheme: 'dark' },
    { name: 'phone-light', viewport: { width: 390, height: 844 }, colorScheme: 'light' },
  ];
  for (const { name, ...profile } of sizes) {
    const context = await browser.newContext(profile);
    // Headless Chromium cannot complete a system dialog. The native save test supplies a file handle.
    await context.addInitScript(() => { window.showSaveFilePicker = undefined; });
    const external = [];
    await context.route('**/*', (route) => {
      if (new URL(route.request().url()).origin === new URL(origin).origin) return route.continue();
      external.push(route.request().url());
      return route.abort();
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const start = performance.now();
    await page.goto(`${origin}/en/`);
    await page.getByRole('heading', { name: 'The Field Guide' }).waitFor();
    const cold = Math.round(performance.now() - start);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme), profile.colorScheme);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${name} page overflow`);
    await verifyLeadingArtwork(page.locator('.cover-art'), '.cover-content', `${name} dashboard cover`);
    if (shots) await page.screenshot({ path: `${shots}/${name}-dashboard.png` });
    const categoryArt = page.locator('.category-art').first();
    await categoryArt.scrollIntoViewIfNeeded();
    await verifyArtwork(categoryArt, `${name} category preview`);
    await page.getByRole('link', { name: /Action rolls Resolve/ }).click();
    await page.getByRole('heading', { name: 'Action Roll Overview' }).waitFor();
    assert.equal(await page.getByRole('link', { name: 'Play at the table', exact: true }).getAttribute('href'), appPath('/en/guide/playing/'));
    const searchTrigger = page.getByRole('button', { name: /Search the reference/ });
    await searchTrigger.focus();
    await page.keyboard.press('Control+k');
    const search = page.getByRole('combobox', { name: 'Search the reference' });
    await search.waitFor();
    await search.press('Escape');
    assert.equal(await searchTrigger.evaluate((button) => document.activeElement === button), true);
    await page.keyboard.press('Control+k');
    if (name === '2k-light') await measureSearch(page, search);
    await search.fill('Esquive');
    await page.getByRole('option').filter({ hasText: 'Evasion' }).first().waitFor();
    await search.press('Enter');
    await page.getByRole('heading', { name: 'Evasion', exact: true }).waitFor();
    assert.match(page.url(), /entry=rule--evasion-/u);
    await page.goto(`${origin}/en/bestiary/?entry=adversary--acid-burrower&tier=1&role=solo#acid-bath`);
    await page.getByRole('heading', { name: 'Acid Burrower', exact: true }).waitFor();
    if (shots) {
      await page.goto(`${origin}/en/bestiary/?entry=adversary--acid-burrower&tier=1&role=solo`);
      await page.getByRole('heading', { name: 'Acid Burrower', exact: true }).waitFor();
      if (await page.locator('.portrait').count()) await page.locator('.portrait').evaluate((picture) => picture.decode());
      await page.screenshot({ path: `${shots}/${name}-bestiary.png` });
      await page.goto(`${origin}/en/bestiary/?entry=adversary--acid-burrower&tier=1&role=solo#acid-bath`);
      await page.getByRole('heading', { name: 'Acid Burrower', exact: true }).waitFor();
    }
    await page.getByRole('link', { name: 'FR', exact: true }).click();
    await page.getByRole('heading', { name: 'Fouisseur acide', exact: true }).waitFor();
    assert.match(page.url(), /\/fr\/bestiary\/\?entry=adversary--acid-burrower&tier=1&role=solo#acid-bath/);
    assert.equal(await page.locator('html').getAttribute('lang'), 'fr');
    if (name === '2k-light') {
      await page.getByLabel('Palier', { exact: true }).selectOption('2');
      const tierTwo = page.locator('#category-results li>a').filter({ hasText: 'Palier 2' }).first();
      const next = await tierTwo.getAttribute('href');
      await tierTwo.click();
      await page.waitForURL((url) => url.pathname + url.search === next);
      await page.waitForFunction(() => document.querySelector('article .entry-context')?.textContent?.includes('Palier 2'));
      await page.keyboard.press('Control+k');
      const frenchSearch = page.getByRole('combobox', { name: 'Rechercher dans le guide' });
      await frenchSearch.fill('Warlock');
      const target = page.getByRole('option').filter({ hasText: 'Occultiste' }).first();
      await target.waitFor();
      assert.match(await target.locator('a').getAttribute('href'), /\/fr\/characters\/\?entry=class--warlock/);
      await frenchSearch.press('Escape');
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${name} entry overflow`);
    if (name === '2k-light') {
      for (const { id } of referenceCategories) await verifyTypeCards(page, 'en', id);
      await verifyWeaponFilters(page);
      await verifyLevelFilter(page);
      await verifyResultGallery(page);
      await verifyWeaponArtworkRecovery(page);
    } else if (name === 'phone-light') {
      await verifyTypeCards(page, 'fr', 'equipment');
      assert.equal(await page.locator('#category-gallery').count(), 0);
    }
    await verifyAutomaticResults(page);
    if (name !== '2k-light') {
      await verifyResultSelection(page, name === 'laptop-dark');
      await verifyResultKeyboard(page);
    }
    await page.goto(`${origin}/en/characters/?entry=ancestry--giant`);
    await page.getByRole('heading', { name: 'Giant', exact: true }).waitFor();
    await verifyEntryLayout(page, name);
    await page.goto(`${origin}/en/characters/?entry=class--wizard`);
    await page.getByRole('heading', { name: 'Wizard', exact: true }).waitFor();
    await page.getByRole('link', { name: 'Codex', exact: true }).first().click();
    await page.getByRole('heading', { name: 'Codex', exact: true }).waitFor();
    const cardLink = page.locator('a[href*="?entry=domain-card--"]').filter({ visible: true }).first();
    await cardLink.click();
    await page.waitForURL(/entry=domain-card--/u);
    await page.locator('#entry-title').waitFor();
    await verifyDomainCards(page, name === 'phone-light' ? 'fr' : 'en');
    if (name === 'phone-light') {
      await page.getByRole('link', { name: 'EN', exact: true }).click();
      await page.waitForURL('**/en/domains/**');
    }
    await verifyGuides(page, name);
    if (name !== '2k-light') {
      await verifyBestiaryCultures(page, name);
      await verifyEnvironmentSceneGuides(page, name);
      await verifyLibrary(page, name);
    }
    if (name !== '2k-light') await verifyShortcutReference(page, name);
    if (name !== '2k-light') await verifyAncestryMixer(page, name);
    if (name !== '2k-light') await verifyCharacterBuilder(page, name);
    if (name !== '2k-light') await verifyEncounterManager(page, name);
    if (name === 'laptop-dark') {
      await verifyPartyTabs(page);
      await verifyNativeSave(page);
    }
    console.log(`${name} dashboard usable in ${cold} ms with external traffic blocked`);
    assert.deepEqual(errors, [], `${name} browser exceptions`);
    assert.deepEqual(external, [], `${name} external runtime calls`);
    await context.close();
  }
} finally {
  await browser?.close();
  server?.kill();
}
