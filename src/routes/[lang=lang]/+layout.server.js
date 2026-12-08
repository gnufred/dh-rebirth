import dashboard from '#lib/generated/dashboard.json';

export function load({ params }) {
  return { locale: params.lang, dashboard };
}
