import assert from 'node:assert/strict';
import { browseUrl, categories } from '../../src/lib/catalogue.js';
import { appPath, loadData, origin, shots, verifyArtwork } from './helpers.mjs';

export async function verifyEntryLayout(page, profile) {
  const portrait = page.locator('.portrait');
  await verifyArtwork(portrait, `${profile} Giant portrait`);
  const { art, heading, reading, width } = await portrait.evaluate((image) => {
    const main = image.parentElement;
    return {
      art: image.getBoundingClientRect().toJSON(),
      heading: main.querySelector('.entry-heading').getBoundingClientRect().toJSON(),
      reading: main.querySelector('.reading').getBoundingClientRect().toJSON(),
      width: main.getBoundingClientRect().width,
    };
  });
  assert.ok(art.right < heading.left, `${profile} portrait is left of the title`);
  assert.equal(art.top, heading.top);
  assert.ok(heading.bottom < reading.top);
  if (profile === 'phone-light') {
    assert.equal(art.left, reading.left);
    assert.ok(art.bottom < reading.top);
    assert.ok(art.width / width <= 0.3);
  } else {
    assert.equal(heading.left, reading.left);
    assert.ok(art.width / width > 0.25 && art.width / width <= 0.46);
  }
}

export async function verifyAutomaticResults(page) {
  await page.goto(`${origin}/en/rules/`);
  const list = page.locator('#category-results .result-list');
  const results = list.getByRole('link');
  const search = page.getByRole('searchbox', { name: 'Search this category' });
  await results.first().waitFor();
  assert.equal(await results.count(), 60);
  assert.equal(await list.getByRole('button').count(), 0);

  await search.focus();
  const scrollTop = await list.evaluate((panel) => {
    panel.scrollTop = panel.scrollHeight - panel.clientHeight - 100;
    return panel.scrollTop;
  });
  await results.nth(119).waitFor({ state: 'attached' });
  assert.equal(await results.count(), 120);
  assert.equal(await list.evaluate((panel) => panel.scrollTop), scrollTop);
  assert.ok(await search.evaluate((input) => document.activeElement === input));

  await results.nth(119).focus();
  await results.nth(120).waitFor({ state: 'attached' });
  await page.keyboard.press('Tab');
  assert.ok(await results.nth(120).evaluate((link) => document.activeElement === link));
  const entries = loadData('en-rules');
  assert.equal(await results.count(), entries.length);

  await search.fill('roll');
  await page.getByRole('button', { name: 'Clear filters' }).click();
  assert.equal(await results.count(), 60);
  assert.equal(await list.evaluate((panel) => panel.scrollTop), 0);

  await page.goto(`${origin}/en/characters/`);
  const illustration = list.getByRole('link', { name: /^Epic Aquatic Beast\b/ }).locator('img');
  await illustration.scrollIntoViewIfNeeded();
  await verifyArtwork(illustration, 'Epic Aquatic Beast list thumbnail');
}

export async function verifyResultSelection(page, splitView) {
  await page.goto(`${origin}/en/characters/?entry=beastform--legendary-beast`);
  const previous = page.getByRole('heading', { name: 'Legendary Beast', exact: true });
  const next = page.getByRole('heading', { name: 'Legendary Hybrid', exact: true });
  const list = page.locator('#category-results .result-list');
  const row = list.getByRole('link', { name: /^Legendary Hybrid\b/ });
  await previous.waitFor();
  const originalList = await list.elementHandle();
  if (splitView) await page.evaluate(() => window.scrollTo(0, 130));
  await row.scrollIntoViewIfNeeded();
  const listScroll = await list.evaluate((panel) => panel.scrollTop);
  const pageScroll = await page.evaluate(() => window.scrollY);
  assert.ok(listScroll > 0);
  if (splitView) assert.ok(pageScroll > 0);

  let release;
  const pending = new Promise((resolve) => { release = resolve; });
  await page.route('**/data/entry/en/beastform--legendary-hybrid.json', async (route) => {
    await pending;
    await route.continue();
  }, { times: 1 });
  try {
    await row.click();
    await page.waitForURL(/entry=beastform--legendary-hybrid$/u);
    await page.locator('.detail[aria-busy="true"]').waitFor();
    assert.equal(await row.getAttribute('aria-current'), 'page');
    assert.ok(await previous.isVisible());
    if (splitView) assert.equal(await page.evaluate(() => window.scrollY), pageScroll);
  } finally {
    release();
  }

  await next.waitFor();
  assert.ok(await originalList.evaluate((panel) => panel === document.querySelector('.result-list')));
  assert.equal(await list.evaluate((panel) => panel.scrollTop), listScroll);
  assert.equal(await row.getAttribute('aria-current'), 'page');
  if (splitView) {
    assert.equal(await page.evaluate(() => window.scrollY), pageScroll);
    assert.ok(await row.evaluate((link) => document.activeElement === link));
  } else {
    assert.ok(await next.evaluate((heading) => heading.getBoundingClientRect().bottom <= innerHeight));
  }

  await page.goBack();
  await previous.waitFor();
  assert.equal(await row.getAttribute('aria-current'), null);
  await page.goForward();
  await next.waitFor();
  assert.equal(await row.getAttribute('aria-current'), 'page');
}

export async function verifyResultGallery(page) {
  const gallery = page.getByRole('region', { name: 'Matching entries' });
  const cards = gallery.getByRole('link');
  const rows = page.locator('#category-results .result-list .result');
  const hrefs = (links) => links.evaluateAll((items) => items.map((item) => item.getAttribute('href')));
  const search = page.getByRole('searchbox', { name: 'Search this category' });

  for (const { id } of categories) {
    const kind = { bestiary: 'adversary', environments: 'environment' }[id];
    const url = browseUrl('en', id, { kind });
    await page.goto(`${origin}${url}`);
    await cards.first().waitFor();
    assert.deepEqual(await hrefs(cards), await hrefs(rows), `${id} gallery matches its list`);
    assert.equal(await gallery.locator('.artwork-image').count(), await cards.count(), `${id} gives every card an image`);
    if (id === 'bestiary') {
      const giantRat = gallery.getByRole('link', { name: /^Giant Rat\b/ });
      const greenOoze = gallery.getByRole('link', { name: /^Green Ooze\b/ });
      await giantRat.scrollIntoViewIfNeeded();
      const art = giantRat.locator('.artwork-image');
      const edges = giantRat.locator('.artwork-backdrop img');
      const source = appPath('/art/adversary--giant-rat.webp');
      assert.equal(await art.getAttribute('src'), source);
      assert.deepEqual(await edges.evaluateAll((images) => images.map((image) => image.getAttribute('src'))), [source, source]);
      assert.equal(await greenOoze.locator('.artwork-backdrop').count(), 0);
      assert.equal((await art.boundingBox()).height, (await greenOoze.locator('.artwork-image').boundingBox()).height);
    }
  }

  await page.goto(`${origin}/en/characters/`);
  await page.getByRole('region', { name: 'Browse by type' }).getByRole('button', { name: 'Ancestry', exact: true }).click();
  assert.equal(await page.getByRole('combobox', { name: 'Type', exact: true }).inputValue(), 'ancestry');
  assert.equal(await cards.count(), 24);
  assert.deepEqual(await hrefs(cards), await hrefs(rows));
  const aetherisArt = cards.first().locator('.artwork-image');
  assert.equal(await aetherisArt.getAttribute('src'), appPath('/art/ancestry--aetheris.webp'));
  await verifyArtwork(aetherisArt, 'Ancestry gallery artwork');
  if (shots) await page.screenshot({ path: `${shots}/ancestry-gallery.png` });

  await search.fill('aetheris');
  const aetheris = gallery.getByRole('link', { name: /^Aetheris\b/u });
  await aetheris.click();
  await page.getByRole('heading', { name: 'Aetheris', exact: true, level: 2 }).waitFor();
  assert.equal(await gallery.count(), 0);
  assert.equal(new URL(page.url()).searchParams.get('kind'), 'ancestry');
  assert.equal(new URL(page.url()).searchParams.get('q'), 'aetheris');
  await page.getByRole('link', { name: /Back to cards/ }).click();
  await aetheris.waitFor();
  assert.deepEqual(await hrefs(cards), await hrefs(rows));
  await search.fill('qzxj-no-match');
  await gallery.getByText('No entries match these filters.').waitFor();
  assert.equal(await cards.count(), 0);

  await page.goto(`${origin}/en/equipment/`);
  await cards.nth(59).waitFor({ state: 'attached' });
  assert.equal(await cards.count(), 60);
  await cards.nth(59).scrollIntoViewIfNeeded();
  await cards.nth(119).waitFor({ state: 'attached' });
  const tier = page.getByRole('combobox', { name: 'Tier', exact: true });
  await tier.selectOption('4');
  assert.deepEqual(await hrefs(cards), await hrefs(rows));
  assert.equal(await cards.first().locator('small').getByText('Tier 4').count(), 1);
}

export async function verifyWeaponArtworkRecovery(page) {
  const weapons = ['tower-shield', 'twisted-dagger', 'wand', 'warhammer'];
  const fullArtwork = new RegExp(`/art/weapon--legendary-(?:${weapons.join('|')})\\.webp(?:\\?.*)?$`, 'u');
  await page.route(fullArtwork, (route) => {
    const url = new URL(route.request().url());
    if (!url.searchParams.has('retry') || url.pathname.endsWith('-wand.webp')) return route.abort();
    return route.continue();
  });

  try {
    await page.goto(`${origin}/en/equipment/?kind=weapon&tier=4`);
    const gallery = page.getByRole('region', { name: 'Matching entries' });
    await gallery.getByRole('link').nth(59).scrollIntoViewIfNeeded();

    for (const weapon of weapons) {
      const card = gallery.locator(`a[href*="entry=weapon--legendary-${weapon}"]`);
      await card.scrollIntoViewIfNeeded();
      const recoveredSource = weapon === 'wand' ? '[src$="-wand-thumb.webp"]' : '[src*="?retry="]';
      await verifyArtwork(card.locator(`.artwork-image${recoveredSource}`), `Recovered Legendary ${weapon} artwork`);
    }
  } finally {
    await page.unroute(fullArtwork);
  }
}

export async function verifyResultKeyboard(page) {
  const firstUrl = `${origin}/en/characters/?entry=ancestry--aetheris&kind=ancestry`;
  await page.goto(firstUrl);
  const list = page.locator('#category-results .result-list');
  const results = list.getByRole('link');
  const waitForEntry = (title) => page.getByRole('heading', { name: title, exact: true, level: 2 }).waitFor();
  await waitForEntry('Aetheris');
  await results.nth(1).waitFor();
  assert.equal(await list.getAttribute('aria-keyshortcuts'), 'ArrowLeft ArrowRight');

  await page.locator('#reading').evaluate((main) => main.focus({ preventScroll: true }));
  await page.keyboard.press('ArrowLeft');
  assert.equal(page.url(), firstUrl);
  await page.keyboard.press('ArrowRight');
  await waitForEntry('Clank');
  assert.equal(await results.nth(1).getAttribute('aria-current'), 'page');
  assert.equal(new URL(page.url()).searchParams.get('kind'), 'ancestry');
  assert.ok(await page.locator('#reading').evaluate((main) => document.activeElement === main));

  const active = results.nth(1);
  const clankUrl = page.url();
  await active.focus();
  for (const key of ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', ' ']) {
    const uncanceled = await active.evaluate((row, key) =>
      row.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })), key);
    assert.ok(uncanceled, `${key} keeps its native behavior`);
  }
  assert.equal(page.url(), clankUrl);
  assert.ok(await active.evaluate((row) => document.activeElement === row));

  for (const control of [
    page.getByRole('searchbox', { name: 'Search this category' }),
    page.getByRole('combobox', { name: 'Type', exact: true }),
  ]) {
    await control.focus();
    assert.ok(await control.evaluate((element) => element.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }))));
    assert.equal(page.url(), clankUrl);
  }

  await active.press('ArrowRight');
  await waitForEntry('Drakona');
  await page.keyboard.press('ArrowLeft');
  await waitForEntry('Clank');
  assert.equal(page.url(), clankUrl);
  await page.goBack();
  await waitForEntry('Drakona');
  await results.first().press('Enter');
  await waitForEntry('Aetheris');

  const equipment = loadData('en-equipment');
  await page.goto(`${origin}${browseUrl('en', 'equipment', { entry: equipment[59].id })}`);
  await waitForEntry(equipment[59].title);
  await results.nth(59).waitFor();
  await page.keyboard.press('ArrowRight');
  await waitForEntry(equipment[60].title);
  assert.equal(await results.nth(60).getAttribute('aria-current'), 'page');
  assert.equal(new URL(page.url()).searchParams.get('entry'), equipment[60].id);
}

export async function verifyTypeCards(page, locale, category) {
  await page.goto(`${origin}${browseUrl(locale, category)}`);
  const fr = locale === 'fr';
  const picker = page.getByRole('region', { name: fr ? 'Parcourir par type' : 'Browse by type' });
  const entries = loadData(locale + '-' + category);
  if (new Set(entries.map(({ kind }) => kind)).size === 1) {
    await page.locator('#category-results .result').first().waitFor();
    assert.equal(await picker.count(), 0);
    return;
  }
  await picker.waitFor();
  const dropdown = page.getByRole('combobox', { name: 'Type', exact: true });
  const [all, ...types] = await dropdown.getByRole('option').evaluateAll((options) => options.map(({ value, label }) => ({ value, label })));
  assert.ok(types.every(({ value }) => value !== 'source'));
  assert.equal(await page.getByRole('combobox', { name: fr ? 'Statut' : 'Status', exact: true }).count(), 0);
  const allTypesLabel = fr ? 'Tous les types' : 'All types';
  const allTypes = picker.getByRole('button', { name: allTypesLabel, exact: true });
  assert.deepEqual((await picker.getByRole('button').allTextContents()).map((label) => label.trim()), [allTypesLabel, ...types.map(({ label }) => label)]);
  assert.equal(await allTypes.getAttribute('aria-pressed'), 'true');

  const [first, second] = types;
  const firstCard = picker.getByRole('button', { name: first.label, exact: true });
  const secondCard = picker.getByRole('button', { name: second.label, exact: true });
  await firstCard.scrollIntoViewIfNeeded();
  await verifyArtwork(firstCard.locator('img'), `${category} type picker thumbnail`);
  if (locale === 'en' && category === 'characters') {
    const beastform = picker.getByRole('button', { name: 'Beastform', exact: true });
    await verifyArtwork(beastform.locator('img'), 'Beastform type picker thumbnail');
  }
  await firstCard.click();
  assert.equal(await dropdown.inputValue(), first.value);
  assert.equal(new URL(page.url()).searchParams.get('kind'), first.value);
  assert.equal(await firstCard.getAttribute('aria-pressed'), 'true');
  const results = page.locator('#category-results .result-list').getByRole('link');
  assert.equal(await results.first().getAttribute('href'), appPath(browseUrl(locale, category, {
    entry: entries.find(({ kind }) => kind === first.value).id,
    kind: first.value,
  })));

  await dropdown.selectOption(second.value);
  assert.equal(await firstCard.getAttribute('aria-pressed'), 'false');
  assert.equal(await secondCard.getAttribute('aria-pressed'), 'true');
  await allTypes.press('Enter');
  assert.equal(await dropdown.inputValue(), all.value);
  assert.equal(new URL(page.url()).searchParams.has('kind'), false);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
}

export async function verifyWeaponFilters(page) {
  await page.goto(`${origin}/en/equipment/?weaponSlot=secondary&trait=Strength`);
  const type = page.getByRole('combobox', { name: 'Type', exact: true });
  await type.waitFor();
  const slot = page.getByRole('combobox', { name: 'Weapon type', exact: true });
  const trait = page.getByRole('combobox', { name: 'Trait', exact: true });
  assert.ok(await slot.isDisabled());
  assert.ok(await trait.isDisabled());
  assert.equal(await slot.inputValue(), '');
  assert.equal(await trait.inputValue(), '');

  const picker = page.getByRole('region', { name: 'Browse by type' });
  await picker.getByRole('button', { name: 'Weapon', exact: true }).click();
  assert.equal(await type.inputValue(), 'weapon');
  assert.ok(await slot.isEnabled());
  assert.ok(await trait.isEnabled());
  assert.deepEqual(await slot.getByRole('option').allTextContents(), ['All', 'Primary', 'Secondary']);
  assert.deepEqual(await trait.getByRole('option').allTextContents(), ['All', 'Agility', 'Finesse', 'Instinct', 'Knowledge', 'Presence', 'Strength']);

  await slot.selectOption('secondary');
  await trait.selectOption('Strength');
  await page.getByRole('combobox', { name: 'Tier', exact: true }).selectOption('1');
  const entries = loadData('en-equipment');
  const expected = entries.filter(({ kind, meta }) =>
    kind === 'weapon' && meta.category === 'secondary' && meta.trait === 'Strength' && Number(meta.tier) === 1).map(({ id }) => id);
  assert.ok(expected.length);
  for (const selector of ['#category-results .result-list', '#category-gallery']) {
    assert.deepEqual(await page.locator(selector).getByRole('link').evaluateAll((links) =>
      links.map((link) => new URL(link.href).searchParams.get('entry'))), expected);
  }

  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await page.waitForURL('**/fr/equipment/?*');
  const frenchSlot = page.getByRole('combobox', { name: 'Type d’arme', exact: true });
  const frenchTrait = page.getByRole('combobox', { name: 'Trait', exact: true });
  await frenchSlot.waitFor();
  assert.equal(await frenchSlot.getByRole('option', { selected: true }).textContent(), 'Secondaire');
  assert.equal(await frenchTrait.getByRole('option', { selected: true }).textContent(), 'Force');
  await page.reload();
  await frenchSlot.getByRole('option', { name: 'Secondaire', selected: true }).waitFor({ state: 'attached' });
  assert.equal(await frenchSlot.inputValue(), 'secondary');
  assert.equal(await frenchTrait.inputValue(), 'Strength');

  await type.selectOption('armor');
  assert.ok(await frenchSlot.isDisabled());
  assert.ok(await frenchTrait.isDisabled());
  assert.equal(new URL(page.url()).searchParams.has('weaponSlot'), false);
  assert.equal(new URL(page.url()).searchParams.has('trait'), false);
  assert.equal(new URL(page.url()).searchParams.get('tier'), '1');

  await type.selectOption('weapon');
  assert.ok(await frenchSlot.isEnabled());
  assert.ok(await frenchTrait.isEnabled());
  assert.equal(await frenchSlot.inputValue(), '');
  await frenchSlot.selectOption('primary');
  await page.getByRole('region', { name: 'Parcourir par type' }).getByRole('button', { name: 'Tous les types', exact: true }).click();
  assert.ok(await frenchSlot.isDisabled());
  assert.ok(await frenchTrait.isDisabled());
  assert.equal(new URL(page.url()).searchParams.has('weaponSlot'), false);
}

export async function verifyLevelFilter(page) {
  await page.goto(`${origin}/en/domains/`);
  const level = page.getByRole('combobox', { name: 'Level', exact: true });
  await level.waitFor();
  const controls = page.locator('#category-results select');
  assert.deepEqual(await controls.evaluateAll((selects) => selects.map((select) => select.getAttribute('aria-label'))),
    ['Type', 'Domain', 'Level']);
  assert.deepEqual(await level.getByRole('option').allTextContents(),
    ['All', ...Array.from({ length: 10 }, (_, index) => `Level ${index + 1}`)]);

  await page.getByRole('combobox', { name: 'Domain', exact: true }).selectOption('blade');
  await level.selectOption('2');
  const entries = loadData('en-domains');
  const expected = entries.filter(({ meta }) => meta?.domain === 'blade' && Number(meta.level) === 2).map(({ id }) => id);
  const results = page.locator('#category-results .result-list').getByRole('link');
  assert.deepEqual(await results.evaluateAll((links) => links.map((link) => new URL(link.href).searchParams.get('entry'))),
    expected);
  await results.filter({ hasText: 'A Soldier’s Bond' }).click();
  await page.getByRole('heading', { name: 'A Soldier’s Bond', exact: true }).waitFor();
  assert.equal(new URL(page.url()).searchParams.get('level'), '2');

  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await page.getByRole('heading', { name: 'Lien du soldat', exact: true }).waitFor();
  const frenchLevel = page.getByRole('combobox', { name: 'Niveau', exact: true });
  assert.equal(await frenchLevel.inputValue(), '2');
  await page.reload();
  await frenchLevel.waitFor();
  assert.equal(await frenchLevel.inputValue(), '2');
  await page.getByRole('button', { name: 'Effacer les filtres', exact: true }).click();
  assert.equal(await frenchLevel.inputValue(), '');
  assert.equal(new URL(page.url()).searchParams.has('level'), false);
}

export async function verifyDomainCards(page, locale) {
  const parent = `${origin}/${locale}/domains/?entry=domain--arcana&kind=domain`;
  const expected = loadData(`${locale}-domains`).filter(({ kind, meta }) => kind === 'domain-card' && meta.domain === 'arcana');
  await page.goto(parent);
  const section = page.getByRole('region', { name: locale === 'fr' ? 'Cartes par niveau' : 'Cards by level' });
  await section.getByRole('heading').waitFor();
  const links = section.getByRole('link');
  const entries = await links.evaluateAll((elements) => elements.map((link) => new URL(link.href).searchParams.get('entry')));
  assert.deepEqual(entries, expected.map(({ id }) => id));
  assert.equal(await section.locator('.link-tag').first().textContent(), locale === 'fr' ? 'Niveau 1' : 'Level 1');
  assert.equal(await section.locator('.link-tag').last().textContent(), locale === 'fr' ? 'Niveau 10' : 'Level 10');
  await page.locator('a[href="#cards-by-level"]').click();
  await page.waitForURL(`${parent}#cards-by-level`);
  await verifyArtwork(links.first().locator('img.artwork-image'), `${locale} Arcana card artwork`);
  await links.first().click();
  await page.getByRole('heading', { name: expected[0].title, level: 2, exact: true }).waitFor();
  const selected = new URL(page.url()).searchParams;
  assert.equal(selected.get('kind'), 'domain-card');
  assert.equal(selected.get('domain'), 'arcana');
  const card = page.locator('article.entry');
  assert.equal(await card.locator('#related-entries, section.related').count(), 0);
  assert.equal(await card.locator('.stat-grid dd').count(), 4);
  await page.goBack();
  await section.waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
}
