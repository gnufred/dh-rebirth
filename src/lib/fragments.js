/** @param {string} hash */
export function readFragment(hash) {
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return '';
  }
}

/**
 * Wait until the reader has rendered before locating a fragment.
 * @param {HTMLElement} container
 * @param {string} id
 * @param {(target: HTMLElement) => void} reveal
 */
export function revealFragment(container, id, reveal = (target) => target.scrollIntoView({ block: 'start' })) {
  if (!id) return;
  const frame = requestAnimationFrame(() => {
    const target = document.getElementById(id);
    if (target && container.contains(target)) reveal(target);
  });
  return () => cancelAnimationFrame(frame);
}
