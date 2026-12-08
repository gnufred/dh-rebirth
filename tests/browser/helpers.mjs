import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

export const origin = (process.env.DH_TEST_URL || 'http://127.0.0.1:4189' + (process.env.DH_BASE_PATH ?? '')).replace(/\/$/u, '');
const base = new URL(origin).pathname.replace(/\/$/u, '');
export const appPath = (path) => base + path;
export const shots = process.env.DH_TEST_SCREENSHOTS;

export function loadData(name) {
  return JSON.parse(readFileSync(`build/data/${name}.json`, 'utf8'));
}

export async function verifyArtwork(image, label) {
  const { width, height, naturalWidth, naturalHeight } = await image.evaluate(async (picture) => {
    await picture.decode();
    const { width, height } = picture.getBoundingClientRect();
    return { width, height, naturalWidth: picture.naturalWidth, naturalHeight: picture.naturalHeight };
  });
  assert.ok(width > 0 && height > 0, `${label} is visible`);
  assert.ok(Math.abs(height - width * naturalHeight / naturalWidth) < 1, `${label} preserves the original aspect ratio`);
}

export async function verifyLeadingArtwork(image, copySelector, label) {
  await verifyArtwork(image, label);
  const { art, copy, stacked } = await image.evaluate((picture, selector) => ({
    art: picture.getBoundingClientRect().toJSON(),
    copy: picture.parentElement.querySelector(selector).getBoundingClientRect().toJSON(),
    stacked: picture.parentElement.classList.contains('landscape') && matchMedia('(max-width: 680px)').matches,
  }), copySelector);
  if (stacked) {
    assert.ok(art.bottom < copy.top, `${label} is above the text`);
    assert.equal(art.left, copy.left);
  } else {
    assert.ok(art.right < copy.left, `${label} is left of the text`);
  }
}
