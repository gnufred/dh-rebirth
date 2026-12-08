import { loadoutSize } from './loadout.js';

export const traits = ['Agility', 'Strength', 'Finesse', 'Instinct', 'Presence', 'Knowledge'];
export const traitModifiers = [2, 1, 1, 0, 0, -1];
export const levelNumbers = Array.from({ length: 10 }, (_, index) => index + 1);
export const achievementLevels = [2, 5, 8];
export const tierForLevel = (level) => level === 1 ? 1 : Math.floor((level + 1) / 3) + 1;
export const tierLimits = { 2: 4, 3: 7, 4: 10 };
const newLoadout = () => Array(loadoutSize).fill('');

export function newAdvancement(type = '', tier = 0) {
  return { type, tier, traits: ['', ''], experiences: ['', ''], card: '', subclass: '', class: '', domain: '' };
}

function newLevel() {
  return {
    experience: '', advancements: [newAdvancement(), newAdvancement()],
    domainCard: '', exchange: { from: '', to: '' }, bonusCards: ['', ''], loadout: newLoadout(),
  };
}

export function newPlan() {
  return {
    version: 1, name: '', pronouns: '', portrait: '', campaign: '', playtest: false,
    level1: {
      class: '', subclass: '', ancestry: '', mixedAncestry: '', community: '', transformation: '',
      primaryWeapon: '', secondaryWeapon: '', armor: '', potion: '',
      classItem: '', spellContainer: '', inventory: '',
      traits: Object.fromEntries(traits.map((trait) => [trait, null])),
      experiences: ['', ''], domainCards: ['', ''], bonusCards: ['', ''], loadout: newLoadout(),
    },
    levels: Object.fromEntries(levelNumbers.slice(1).map((level) => [level, newLevel()])),
  };
}

export function traitChoices(assignments, trait) {
  const taken = traits.filter((name) => name !== trait).map((name) => assignments[name]);
  return [...new Set(traitModifiers)].filter((value) =>
    taken.filter((other) => other === value).length < traitModifiers.filter((other) => other === value).length);
}

export function experienceChoices(plan, level) {
  return [
    { id: '1a', name: plan.level1.experiences[0] },
    { id: '1b', name: plan.level1.experiences[1] },
    ...achievementLevels.filter((entry) => entry <= level).map((entry) => ({
      id: String(entry), name: plan.levels[entry].experience,
    })),
  ].filter(({ name }) => name.trim());
}

// Keep file labels independent of the current UI language.
export function planFilename(name) {
  return (name.trim().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/gu, '').slice(0, 90) || 'character') + '.yaml';
}
