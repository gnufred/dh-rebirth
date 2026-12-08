export function handle({ event, resolve }) {
  const lang = event.params.lang === 'fr' ? 'fr' : 'en';
  return resolve(event, {
    transformPageChunk: ({ html }) => html.replace('%dh.lang%', lang),
  });
}
