export const searchResultLimit = 18;

const exactTitleScore = 300;
const titlePrefixScore = 160;

export function titleMatches(metadata, query) {
  const matches = new Map();
  if (!query) return matches;

  for (const { id, keys } of metadata) {
    if (keys.includes(query)) {
      matches.set(id, { id, score: exactTitleScore });
    } else if (keys.some((key) => key.startsWith(query))) {
      matches.set(id, { id, score: titlePrefixScore });
    }
  }
  return matches;
}

export function rankedResultIds(matches) {
  return [...matches.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, searchResultLimit)
    .map(({ id }) => id);
}
