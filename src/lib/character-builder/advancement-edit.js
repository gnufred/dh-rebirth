import { newAdvancement } from './plan.js';
import { planProgression } from './progression.js';

const tierMatters = new Set(['domainCard', 'subclass', 'multiclass']);
const cardPicks = (level) => [level.domainCard, level.exchange, ...level.bonusCards];

export function groupAdvancements(options) {
  const groups = new Map();
  for (const option of options) {
    if (!groups.has(option.type)) groups.set(option.type, []);
    groups.get(option.type).push(option);
  }
  return Array.from(groups, ([type, choices]) => ({
    type,
    choices: tierMatters.has(type) ? choices : [choices.at(-1)],
    usesLeft: choices.reduce((sum, option) => sum + option.usesLeft, 0),
    cost: choices[0].cost,
  }));
}

function firstConflict(before, after, level, index, draftIndex) {
  for (const original of before.slice(level - 2)) {
    const updated = after[original.level - 2];
    const sameLevel = original.level === level;
    const lostAdvance = original.advancements.some((advance, position) => {
      if (!advance.selected || sameLevel && position === index) return false;
      const revised = updated.advancements[sameLevel ? 1 - draftIndex : position];
      return !revised.selected || (!sameLevel && revised.upgrade?.stage !== advance.upgrade?.stage);
    });
    const updatedCards = cardPicks(updated);
    const lostCard = cardPicks(original).some((pick, position) =>
      pick?.selected && pick.selected.id !== updatedCards[position]?.selected?.id);
    if (lostAdvance || lostCard) return original.level;
  }
}

export function previewAdvancement(plan, catalogue, progress, { level, index }, draft) {
  const row = plan.levels[level];
  const other = row.advancements[1 - index];
  // Apply the other choice first so changing a choice cannot borrow the picks it already uses.
  const draftIndex = other.type ? 1 : 0;
  const advancements = other.type ? [other, draft] : [draft, newAdvancement()];
  const projected = planProgression({ ...plan, levels: { ...plan.levels, [level]: { ...row, advancements } } }, catalogue);
  const projectedLevel = projected.levels[level - 2];
  const view = projectedLevel.advancements[draftIndex];
  const plannedCards = new Set(cardPicks(progress.levels[level - 2]).map((pick) => pick?.selected?.id));
  const availableCards = view.availableCards.filter(({ id }) => !plannedCards.has(id));
  const laterUses = new Map();
  for (const future of progress.levels.slice(level - 1)) {
    for (const { selected } of future.advancements) {
      if (selected) laterUses.set(selected.id, (laterUses.get(selected.id) ?? 0) + 1);
    }
  }
  const options = view.options.map((option) => ({ ...option, usesLeft: option.usesLeft - (laterUses.get(option.id) ?? 0) }))
    .filter(({ usesLeft, cardLimit }) => usesLeft > 0 && (!cardLimit || availableCards.some(({ meta }) => meta.level <= cardLimit)));
  return {
    advancements, options, view,
    budget: projectedLevel.remaining + (view.selected?.cost ?? 0),
    domainCards: view.domainCard?.options.filter(({ id }) => !plannedCards.has(id)) ?? [],
    conflict: view.selected && firstConflict(progress.levels, projected.levels, level, index, draftIndex),
  };
}
