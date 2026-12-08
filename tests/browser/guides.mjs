import assert from 'node:assert/strict';
import { guideUrl } from '../../src/lib/guide.js';
import { appPath, origin, shots, verifyArtwork, verifyLeadingArtwork } from './helpers.mjs';

async function captureShowcase(page, showcase, profile, name) {
  await showcase.locator('img').evaluateAll(async (pictures) => {
    const visible = pictures.filter((picture) => {
      const { top, bottom, left, right, width, height } = picture.getBoundingClientRect();
      return width > 0 && height > 0 && top < innerHeight && bottom > 0 && left < innerWidth && right > 0;
    });
    await Promise.all(visible.map((picture) => {
      picture.loading = 'eager';
      return picture.decode();
    }));
  });
  await page.screenshot({ path: shots + '/' + profile + '-' + name + '.png' });
}

export async function verifyBestiaryCultures(page, profile) {
  await page.goto(`${origin}/en/bestiary/`);
  const showcase = page.getByRole('region', { name: 'Cultures', exact: true });
  const sea = showcase.getByRole('link', { name: /^Sea and River Dwellers/ });
  await sea.waitFor();
  assert.equal(await showcase.locator('.group-card').count(), 20);
  assert.equal(await sea.locator('.artwork-image').getAttribute('src'), appPath('/art/adversary--lamplight-beguiler.webp'));
  if (shots) await captureShowcase(page, showcase, profile, 'bestiary-cultures');
  const elemental = showcase.getByRole('link', { name: /^Elemental Spirits/ });
  const image = elemental.locator('.artwork-image');
  const backdrop = elemental.locator('.artwork-backdrop');
  await image.scrollIntoViewIfNeeded();
  const edges = backdrop.locator('img');
  const source = await image.getAttribute('src');
  assert.deepEqual(await edges.evaluateAll((pictures) => pictures.map((picture) => picture.getAttribute('src'))), [source, source]);
  assert.equal(await backdrop.getAttribute('aria-hidden'), 'true');
  assert.equal(await sea.locator('.artwork-backdrop').count(), 0, 'Matching artwork fills the frame directly');
  const frame = await image.evaluate(async (picture) => {
    await picture.decode();
    return {
      imageRatio: picture.naturalWidth / picture.naturalHeight,
      frameRatio: picture.clientWidth / picture.clientHeight,
      foregroundFit: getComputedStyle(picture).objectFit,
    };
  });
  assert.ok(frame.imageRatio > frame.frameRatio, 'Test artwork is wider than its frame');
  assert.ok(Math.abs(frame.frameRatio - 2 / 3) < 0.01);
  assert.equal(frame.foregroundFit, 'contain');
  const type = page.getByRole('combobox', { name: 'Type', exact: true });
  await showcase.getByRole('link', { name: 'Browse adversaries' }).click();
  await page.waitForURL('**/en/bestiary/?kind=adversary');
  assert.equal(await type.inputValue(), 'adversary');
  await type.selectOption('culture');
  const list = page.locator('#category-results .result-list');
  assert.equal(await list.getByRole('link').count(), 20);
  await list.getByRole('link', { name: /^Sea and River Dwellers/ }).click();
  await page.getByRole('heading', { name: 'Sea and River Dwellers', level: 2 }).waitFor();
  assert.ok(await page.getByRole('link', { name: /Digital Florentine Codex/ }).isVisible());
  const creatures = page.getByRole('region', { name: 'Creatures in this family' });
  const cards = creatures.locator('.guide-links.gallery a.illustrated');
  const count = await cards.count();
  assert.ok(count > 0);
  await page.getByRole('link', { name: `View creatures (${count})`, exact: true }).click();
  await page.waitForURL((url) => url.hash === '#creatures');
  const kelpie = creatures.getByRole('link', { name: /^Kelpie/ });
  const portrait = kelpie.locator('.artwork-image');
  assert.equal(await portrait.getAttribute('src'), appPath('/art/adversary--kelpie.webp'));
  await portrait.scrollIntoViewIfNeeded();
  await verifyArtwork(portrait, `${profile} culture member artwork`);
  await kelpie.click();
  await page.getByRole('heading', { name: 'Kelpie', exact: true, level: 2 }).waitFor();
  const families = page.getByRole('list', { name: 'Cultures', exact: true });
  assert.deepEqual(await families.getByRole('link').allTextContents(), ['Fey and Bargainers', 'Sea and River Dwellers']);
  await families.getByRole('link', { name: 'Fey and Bargainers' }).click();
  await page.getByRole('heading', { name: 'Fey and Bargainers', level: 2 }).waitFor();
  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await page.getByRole('heading', { name: 'Fées et faiseurs de pactes', level: 2 }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${profile} culture profile overflow`);
}

export async function verifyEnvironmentSceneGuides(page, profile) {
  await page.goto(`${origin}/en/environments/`);
  const showcase = page.getByRole('region', { name: 'Scene Guides', exact: true });
  const markets = showcase.getByRole('link', { name: /^Markets and Intrigue/ });
  await markets.waitFor();
  assert.equal(await showcase.locator('.group-card').count(), 9);
  assert.equal(await markets.locator('.artwork-image').getAttribute('src'), appPath('/art/environment--bustling-marketplace.webp'));
  if (shots) await captureShowcase(page, showcase, profile, 'scene-guides');
  await showcase.getByRole('link', { name: 'Browse environments', exact: true }).click();
  await page.waitForURL('**/en/environments/?kind=environment');
  const type = page.getByRole('combobox', { name: 'Type', exact: true });
  assert.equal(await type.inputValue(), 'environment');
  await type.selectOption('scene-guide');
  const list = page.locator('#category-results .result-list');
  assert.equal(await list.getByRole('link').count(), 9);
  await list.getByRole('link', { name: /^Markets and Intrigue/ }).click();
  await page.getByRole('heading', { name: 'Markets and Intrigue', level: 2 }).waitFor();
  await page.getByRole('heading', { name: 'At your table' }).waitFor();
  const members = page.getByRole('region', { name: 'Environments in this guide' });
  const cards = members.locator('.guide-links.gallery a.illustrated');
  assert.equal(await cards.count(), 7);
  await page.getByRole('link', { name: 'View environments (7)', exact: true }).click();
  await page.waitForURL((url) => url.hash === '#environments');
  const masquerade = members.getByRole('link', { name: /^Masquerade Ball/ });
  assert.match(await masquerade.innerText(), /Tier 2 · Social/u);
  const artwork = masquerade.locator('.artwork-image');
  assert.equal(await artwork.getAttribute('src'), appPath('/art/environment--masquerade-ball.webp'));
  await artwork.scrollIntoViewIfNeeded();
  await verifyArtwork(artwork, `${profile} scene guide environment artwork`);
  await masquerade.click();
  await page.getByRole('heading', { name: 'Masquerade Ball', exact: true, level: 2 }).waitFor();
  const guides = page.getByRole('list', { name: 'Scene Guides', exact: true });
  assert.deepEqual(await guides.getByRole('link').allTextContents(), ['Markets and Intrigue', 'Heists and Ambushes']);
  await guides.getByRole('link', { name: 'Heists and Ambushes' }).click();
  await page.getByRole('heading', { name: 'Heists and Ambushes', level: 2 }).waitFor();
  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await page.getByRole('heading', { name: 'Casses et embuscades', level: 2 }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${profile} scene guide overflow`);
}

export async function verifyGuides(page, name) {
  await page.getByRole('navigation', { name: 'Reference index' }).getByRole('link', { name: 'Learn & Play' }).click();
  await page.getByRole('heading', { name: 'Learn & Play', exact: true }).waitFor();
  await verifyLeadingArtwork(page.locator('.guide-art'), '.guide-header-copy', `${name} guide cover`);
  const classPreview = page.locator('#character-guides .artwork-image').first();
  await classPreview.scrollIntoViewIfNeeded();
  await verifyArtwork(classPreview, `${name} class guide preview`);
  await page.evaluate(() => window.scrollTo(0, 0));
  if (shots) await page.screenshot({ path: `${shots}/${name}-guide.png` });
  await page.getByRole('link', { name: /Play at the table/ }).click();
  await page.getByRole('heading', { name: 'Make an action roll', exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${name} guide overflow`);

  for (const locale of ['fr', 'en']) {
    await page.goto(`${origin}${guideUrl(locale, 'classes')}`);
    await page.evaluate(async () => { await document.fonts.ready; });
    const portraitOffsets = await page.locator('#scouting a.illustrated').evaluateAll((cards) => cards.map((card) => {
      const portrait = card.querySelector('.artwork-image').getBoundingClientRect();
      return portrait.top - card.getBoundingClientRect().top - card.clientTop;
    }));
    assert.equal(portraitOffsets.length, 3);
    assert.ok(portraitOffsets.every((offset) => Math.abs(offset) < 1), `${name} ${locale} scouting portraits align with the top of each card`);
  }
  const brawlerCard = page.locator('#front-line').getByRole('link', { name: 'Brawler', exact: true });
  const brawlerArt = brawlerCard.locator('.artwork-image');
  await brawlerArt.scrollIntoViewIfNeeded();
  assert.equal(await brawlerArt.getAttribute('src'), appPath('/art/class--brawler.webp'));
  assert.equal(await brawlerCard.locator('.link-description').count(), 0);
  assert.ok(await brawlerArt.evaluate((image) => image.clientWidth >= 100));
  await verifyArtwork(brawlerArt, `${name} Brawler card artwork`);

  await page.getByRole('button', { name: /Search the reference/ }).focus();
  await page.keyboard.press('Control+k');
  const search = page.getByRole('combobox', { name: 'Search the reference' });
  await search.fill('Bard class guide');
  await page.getByRole('option').filter({ hasText: 'Bard class guide' }).first().waitFor();
  await search.press('Enter');
  await page.getByRole('heading', { name: 'Bard', exact: true, level: 1 }).waitFor();
  await page.getByRole('heading', { name: 'Troubadour', exact: true, level: 2 }).waitFor();
  await verifyLeadingArtwork(page.locator('.guide-art'), '.guide-header-copy', `${name} Bard guide artwork`);
  const subclassArt = page.locator('#choose-a-subclass').getByRole('link', { name: 'Troubadour', exact: true }).locator('.artwork-image');
  assert.equal(await subclassArt.getAttribute('src'), appPath('/art/subclass--troubadour.webp'));
  await subclassArt.click();
  await page.waitForURL((url) => url.hash === '#subclass--troubadour');
  const sectionArt = page.locator('#subclass--troubadour .section-art');
  assert.equal(await sectionArt.getAttribute('src'), await subclassArt.getAttribute('src'));
  await verifyArtwork(sectionArt, `${name} Troubadour section artwork`);
  const domainArt = page.locator('#class-domains').getByRole('link', { name: 'Codex', exact: true }).locator('.artwork-image');
  assert.equal(await domainArt.getAttribute('src'), appPath('/art/domain--codex.webp'));
  if (shots) await page.screenshot({ path: `${shots}/${name}-class-guide.png` });

  await page.goto(`${origin}${guideUrl('en', 'domain--sage', 'domain-card--forest-sprites')}`);
  const card = page.locator('#domain-card--forest-sprites[open]');
  await card.getByRole('link', { name: 'Open in the catalogue' }).waitFor();
  const domainCardArt = card.locator('summary .artwork-image');
  assert.equal(await domainCardArt.getAttribute('src'), appPath('/art/domain-card--forest-sprites.webp'));
  await verifyArtwork(domainCardArt, `${name} expanded domain card artwork`);
  await page.getByRole('link', { name: 'FR', exact: true }).click();
  await page.waitForURL((url) => url.href === origin + guideUrl('fr', 'domain--sage', 'domain-card--forest-sprites'));
  await card.getByRole('link', { name: 'Ouvrir dans le catalogue' }).waitFor();
  if (name === '2k-light') {
    await page.getByRole('button', { name: 'Déplier toutes les cartes' }).click();
    assert.equal(await page.locator('.domain-card[open]').count(), 21);
    assert.match(page.url(), /#domain-card--forest-sprites$/u);
    await page.getByRole('button', { name: 'Replier toutes les cartes' }).click();
    assert.equal(await page.locator('.domain-card[open]').count(), 0);
  }
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${name} domain guide overflow`);
}
