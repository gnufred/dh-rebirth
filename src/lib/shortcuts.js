export const shortcutsTitle = { en: 'Keyboard shortcuts', fr: 'Raccourcis clavier' };

export function shortcutsUrl(locale) {
  return `/${locale}/keyboard-shortcuts/`;
}

/** @param {KeyboardEvent} event */
export function readingArrowDirection(event) {
  const { key, target } = event;
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return 0;
  if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return 0;
  if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, select, textarea, dialog'))) return 0;
  return key === 'ArrowLeft' ? -1 : 1;
}
