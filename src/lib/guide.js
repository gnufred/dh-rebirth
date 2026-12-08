export const guideLabel = (locale) => locale === 'fr' ? 'Apprendre et jouer' : 'Learn & Play';

export function guideUrl(locale, topic = '', anchor = '') {
  const path = topic && topic !== 'home' ? `${encodeURIComponent(topic)}/` : '';
  return `/${locale}/guide/${path}${anchor ? `#${encodeURIComponent(anchor)}` : ''}`;
}

export function domainGuideTopic(domain) {
  return `domain--${domain}`;
}

export function guideForRecord(record) {
  if (!record) return null;
  switch (record.kind) {
    case 'class':
    case 'domain':
      return { topic: record.id };
    case 'subclass':
      return { topic: `class--${record.meta.class}`, anchor: record.id };
    case 'domain-card':
      return { topic: domainGuideTopic(record.meta.domain), anchor: record.id };
    default:
      return null;
  }
}
