export const encounterKind = 'dh-rebirth-encounter';
export const tiers = [1, 2, 3, 4];
export const maxFear = 12;
export const maxQuantity = 99;
export const maxCounter = 9999;
export const battleLengths = ['standard', 'shorter', 'longer'];
export const damageAdjustments = ['standard', 'die', 'static'];
export const countdownKinds = ['standard', 'progress', 'consequence', 'special'];
export const actorStatuses = ['active', 'reserve', 'defeated', 'withdrawn'];
export const trackedStats = {
  difficulty: [0, maxCounter], hp: [1, maxCounter], stress: [0, maxCounter],
  attackModifier: [-maxCounter, maxCounter], thresholds: null, standardAttack: null,
};

export const roleCosts = { minion: 0, social: 1, support: 1, horde: 2, ranged: 2, skulk: 2, standard: 2, leader: 3, bruiser: 4, solo: 5 };
const heavierRoles = new Set(['bruiser', 'horde', 'leader', 'solo']);

export function newEncounter() {
  return {
    kind: encounterKind, version: 1, name: '', objective: '', stakes: '', partySize: 4, tier: 1,
    length: 'standard', damage: 'standard', adversaries: [], environments: [], countdowns: [], run: null,
  };
}

export function nextId(rows) {
  return rows.reduce((last, row) => Math.max(last, row.id), 0) + 1;
}

export function newCountdown(id) {
  return { id, name: '', kind: 'standard', start: 4, trigger: '', effect: '' };
}

export function riverEncounter({ name, objective, stakes, progress, trigger, effect }) {
  const encounter = newEncounter();
  return {
    ...encounter, name, objective, stakes,
    environments: ['environment--raging-river'],
    adversaries: [{ id: 1, cardId: 'adversary--glass-snake', quantity: 1, reserve: true }],
    countdowns: [{ ...newCountdown(1), name: progress, kind: 'progress', trigger, effect }],
  };
}

function rosterCost(roster, partySize) {
  const minions = roster.filter(({ role }) => role === 'minion').reduce((count, row) => count + row.quantity, 0);
  const others = roster.reduce((cost, { quantity, role }) => cost + quantity * (roleCosts[role] ?? 0), 0);
  return { total: others + Math.ceil(minions / partySize), partialMinions: minions % partySize };
}

export function battleBudget(encounter, catalogue) {
  const { adversaries, partySize, tier, length, damage } = encounter;
  const roster = adversaries.map(({ cardId, quantity, reserve }) => {
    const meta = catalogue.get(cardId)?.meta;
    return { quantity, reserve, role: meta?.role, tier: meta?.tier };
  });
  const solos = roster.filter(({ role }) => role === 'solo').reduce((count, row) => count + row.quantity, 0);
  const complete = roster.every(({ role }) => Object.hasOwn(roleCosts, role));
  const adjustments = [
    ['shorter', length === 'shorter' ? -1 : 0],
    ['multipleSolos', solos >= 2 ? -2 : 0],
    ['boostedDamage', damage !== 'standard' ? -2 : 0],
    ['lowerTier', roster.some((row) => row.tier < tier) ? 1 : 0],
    ['lightRoster', complete && roster.length && !roster.some(({ role }) => heavierRoles.has(role)) ? 1 : 0],
    ['longer', length === 'longer' ? 2 : 0],
  ].filter(([, amount]) => amount);
  const base = 3 * partySize + 2;
  const budget = base + adjustments.reduce((sum, [, amount]) => sum + amount, 0);
  const opening = rosterCost(roster.filter(({ reserve }) => !reserve), partySize).total;
  const { total, partialMinions } = rosterCost(roster, partySize);
  return { base, budget, adjustments, opening, reserves: total - opening, total, partialMinions, complete };
}

export function newActor(id, cardId, status = 'active') {
  return {
    id, cardId, status, hp: 0, stress: 0, conditions: '', spotlights: 0, evolved: false, stats: {}, tokens: [],
  };
}

export function startEncounter(encounter) {
  const actors = [];
  for (const { cardId, quantity, reserve } of encounter.adversaries) {
    for (let count = 0; count < quantity; count++) {
      actors.push(newActor(actors.length + 1, cardId, reserve ? 'reserve' : 'active'));
    }
  }
  return {
    actors, environments: [...encounter.environments], countdowns: encounter.countdowns.map((timer) => ({ ...timer, remaining: null })),
    pools: [], damage: encounter.damage, spotlight: 'players', finished: false,
  };
}

export function passSpotlight(run) {
  run.spotlight = 'players';
  for (const actor of run.actors) actor.spotlights = 0;
}

export function finishEncounter(run) {
  passSpotlight(run);
  for (const pool of run.pools) pool.value = 0;
  run.finished = true;
}

export function groupActors(actors, catalogue, reserve = false) {
  const groups = new Map();
  for (const [position, actor] of actors.entries()) {
    if ((actor.status === 'reserve') !== reserve) continue;
    const card = catalogue.get(actor.cardId);
    const key = card?.meta.role === 'minion' ? card.id : actor.id;
    if (!groups.has(key)) groups.set(key, { key, card, positions: [] });
    groups.get(key).positions.push(position);
  }
  return [...groups.values()];
}

export function readNumber(input, previous, min, max) {
  const number = input.valueAsNumber;
  const result = Number.isSafeInteger(number) ? Math.min(max, Math.max(min, number)) : previous;
  input.value = result;
  return result;
}
