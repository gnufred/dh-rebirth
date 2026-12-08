export function canonicalUrl(pathname, siteRoot) {
  const url = new URL('https://gnufred.dev/dh-rebirth/');
  url.pathname += pathname.slice(siteRoot.length);
  return url.href;
}
