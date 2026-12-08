const mimeTypes = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.avif': 'image/avif',
};
export const portraitAccept = Object.keys(mimeTypes).join(',');
const pathParts = (path) => path.replaceAll('\\', '/').split('/').filter((part) => part && part !== '.');
const filePath = (file) => file.webkitRelativePath || file.name;

export function portraitMimeType(path) {
  return mimeTypes[path.match(/\.[a-z]+$/iu)?.[0].toLowerCase()];
}

export function isPortraitFile(file) {
  return Boolean(portraitMimeType(file.name))
    && (!file.type || /^image\/(?:png|jpeg|webp|gif|avif)$/iu.test(file.type));
}

export function bundledPortrait(path) {
  return path.startsWith('/art/') && portraitMimeType(path) && !path.includes('..') && !path.includes('\\') ? path : '';
}

export function findPortrait(reference, planFile, images) {
  if (!reference || bundledPortrait(reference)) return undefined;
  const parts = pathParts(reference);
  const folder = pathParts(filePath(planFile)).slice(0, -1);
  for (const part of parts) {
    if (part === '..') folder.pop();
    else folder.push(part);
  }
  const exact = images.filter((file) => pathParts(filePath(file)).join('/') === folder.join('/'));
  if (exact.length === 1) return exact[0];
  const matchingNames = images.filter((file) => file.name === parts.at(-1));
  return matchingNames.length === 1 ? matchingNames[0] : undefined;
}
