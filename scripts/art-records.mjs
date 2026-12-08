import { open, readdir } from 'node:fs/promises';

const artRoot = 'static/art';
const tieredKinds = new Set(['armor', 'equipment', 'weapon']);
const tierPrefix = /^(?:improved|advanced|legendary)\s+/iu;

function familyOf({ kind, title }) {
  if (!tieredKinds.has(kind)) return;
  return `${kind}:${title.replace(tierPrefix, '').toLowerCase()}`;
}

async function dimensions(path) {
  const file = await open(path, 'r');
  try {
    const header = Buffer.alloc(32);
    await file.read(header, 0, header.length, 0);
    if (header.toString('ascii', 12, 16) === 'VP8 ') {
      return { width: header.readUInt16LE(26) & 0x3fff, height: header.readUInt16LE(28) & 0x3fff };
    }
    if (header.toString('ascii', 12, 16) === 'VP8X') {
      return { width: 1 + header.readUIntLE(24, 3), height: 1 + header.readUIntLE(27, 3) };
    }
    return {};
  } finally { await file.close(); }
}

export async function artworks(records) {
  const available = new Set(await readdir(artRoot));
  const hasPortrait = (id) => available.has(`${id}.webp`) && available.has(`${id}-thumb.webp`);
  const familyPortraits = new Map();
  for (const record of records) {
    const family = familyOf(record);
    if (!family || !hasPortrait(record.id)) continue;
    if (!familyPortraits.has(family) || !tierPrefix.test(record.title)) familyPortraits.set(family, record.id);
  }

  const images = new Map();
  for (const record of records) {
    const imageId = hasPortrait(record.id) ? record.id : familyPortraits.get(familyOf(record));
    if (imageId) images.set(record.id, imageId);
  }

  const portraits = new Map();
  const art = new Map();
  for (const [id, imageId] of images) {
    if (!portraits.has(imageId)) {
      const frame = await dimensions(`${artRoot}/${imageId}.webp`);
      portraits.set(imageId, { src: `/art/${imageId}.webp`, thumbnail: `/art/${imageId}-thumb.webp`, ...frame });
    }
    art.set(id, portraits.get(imageId));
  }
  return art;
}
