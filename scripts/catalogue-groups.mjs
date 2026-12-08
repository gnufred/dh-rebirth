import { cultures } from '../content/bestiary/cultures.mjs';
import { sceneGuides } from '../content/environments/scene-guides.mjs';

const headings = [
  ['In Daggerheart', 'Folklore and fantasy', 'At your table'],
  ['Dans Daggerheart', 'Folklore et fantasy', 'À votre table'],
];

function guideBody(guide, language) {
  const [game, lore, table] = headings[language];
  return [
    guide.intro[language],
    `## ${game}\n\n${guide.game[language]}`,
    guide.lore && `## ${lore}\n\n${guide.lore[language]}`,
    `## ${table}\n\n${guide.table[language]}`,
  ].filter(Boolean).join('\n\n');
}

const collections = [
  { guides: cultures, category: 'bestiary', kind: 'culture', memberKind: 'adversary' },
  { guides: sceneGuides, category: 'environments', kind: 'scene-guide', memberKind: 'environment' },
];

export function buildCatalogueGroups(imported) {
  const entries = new Map(imported.map((record) => [record.id, record]));
  const memberships = new Map();
  const records = collections.flatMap(({ guides, category, kind, memberKind }) => guides.map((guide, index) => {
    const id = `${kind}--${guide.id}`;
    const coverId = `${memberKind}--${guide.cover}`;
    const members = guide.members.trim().split(/\s+/u).map((slug) => `${memberKind}--${slug}`);
    if (!members.includes(coverId) || new Set(members).size !== members.length) {
      throw new Error(`Invalid cover or duplicate member in ${id}`);
    }
    for (const member of members) {
      if (entries.get(member)?.kind !== memberKind) throw new Error(`Unknown ${memberKind} ${member} in ${id}`);
      const groups = memberships.get(member) ?? [];
      groups.push(id);
      memberships.set(member, groups);
    }
    const { sourceLabel, sourceUrl, sourcePage, localSourceUrl } = entries.get(coverId);
    return {
      id, category, kind, coverId,
      title: guide.title[0], titleFr: guide.title[1],
      body: guideBody(guide, 0), bodyFr: guideBody(guide, 1),
      meta: { groupOrder: index }, related: members,
      sourceLabel, sourceUrl, sourcePage, localSourceUrl, extraSources: guide.sources,
    };
  }));
  return { records, memberships };
}
