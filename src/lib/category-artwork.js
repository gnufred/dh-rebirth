const artworkByCategory = new Map([
  ['rules', 'codex'],
  ['characters', 'travelers'],
  ['domains', 'arcana'],
  ['equipment', 'provisions'],
  ['bestiary', 'tracks'],
  ['environments', 'wilderness'],
  ['gm', 'maps'],
  ['resources', 'maps'],
]);

/** @param {string} category */
export function categoryArtwork(category) {
  const name = artworkByCategory.get(category) ?? 'codex';
  return {
    src: `/art/placeholders/${name}.webp`,
    thumbnail: `/art/placeholders/${name}-thumb.webp`,
    width: 480,
    height: 720,
  };
}
