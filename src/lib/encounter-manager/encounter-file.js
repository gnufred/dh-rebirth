import { readYaml, writeYaml } from '../yaml-file.js';
import {
  actorStatuses, battleLengths, countdownKinds, damageAdjustments, encounterKind, maxCounter, maxQuantity, newEncounter, trackedStats,
} from './encounter.js';

function invalid() {
  throw new Error('Invalid encounter field');
}

function object(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid();
  return value;
}

function text(value = '') {
  if (typeof value !== 'string') invalid();
  return value;
}

function integer(value, min = 0, max = maxCounter) {
  if (!Number.isSafeInteger(value) || value < min || value > max) invalid();
  return value;
}

function flag(value = false) {
  if (typeof value !== 'boolean') invalid();
  return value;
}

function choice(value, options) {
  if (!options.includes(value)) invalid();
  return value;
}

function cardId(value, kind) {
  if (!text(value).startsWith(`${kind}--`)) invalid();
  return value;
}

function list(value = [], parse, key) {
  if (!Array.isArray(value)) invalid();
  const items = value.map(parse);
  if (new Set(items.map(key)).size !== items.length) invalid();
  return items;
}

const byId = ({ id }) => id;
const idOf = (id) => integer(id, 1, Number.MAX_SAFE_INTEGER - 1);
const readEnvironments = (value) => list(value, (id) => cardId(id, 'environment'), (id) => id);

function rosterRow(row) {
  const { id, cardId: entry, quantity, reserve } = object(row);
  return { id: idOf(id), cardId: cardId(entry, 'adversary'), quantity: integer(quantity, 1, maxQuantity), reserve: flag(reserve) };
}

function countdown(row) {
  const { id, name, kind, start, trigger, effect } = object(row);
  return { id: idOf(id), name: text(name), kind: choice(kind, countdownKinds), start: integer(start, 1), trigger: text(trigger), effect: text(effect) };
}

function counters(rows) {
  return list(rows, (row) => {
    const { id, name, value } = object(row);
    return { id: idOf(id), name: text(name), value: integer(value) };
  }, byId);
}

function actor(row) {
  const { id, cardId: entry, status, hp = 0, stress = 0, conditions, spotlights = 0, evolved, stats = {}, tokens } = object(row);
  object(stats);
  const overrides = Object.fromEntries(Object.entries(trackedStats).flatMap(([field, range]) => {
    if (!Object.hasOwn(stats, field)) return [];
    return [[field, range ? integer(stats[field], ...range) : text(stats[field])]];
  }));
  return {
    id: idOf(id), cardId: cardId(entry, 'adversary'), status: choice(status, actorStatuses), hp: integer(hp), stress: integer(stress),
    conditions: text(conditions), spotlights: integer(spotlights), evolved: flag(evolved), stats: overrides, tokens: counters(tokens),
  };
}

function restoreRun(value) {
  const { actors, environments, countdowns, pools, damage = 'standard', spotlight = 'players', finished } = object(value);
  return {
    actors: list(actors, actor, byId), environments: readEnvironments(environments),
    countdowns: list(countdowns, (row) => ({ ...countdown(row), remaining: row.remaining == null ? null : integer(row.remaining) }), byId),
    pools: counters(pools), damage: choice(damage, damageAdjustments), spotlight: choice(spotlight, ['players', 'gm']), finished: flag(finished),
  };
}

export function restoreEncounter(value) {
  const blank = newEncounter();
  const { kind, version, name, objective, stakes, partySize = blank.partySize, tier = blank.tier, length = blank.length,
    damage = blank.damage, adversaries, environments, countdowns, run = null } = object(value);
  if (kind !== encounterKind || version !== 1) throw new Error('Unsupported encounter format');
  return {
    kind, version, name: text(name), objective: text(objective), stakes: text(stakes),
    partySize: integer(partySize, 1, maxQuantity), tier: integer(tier, 1, 4),
    length: choice(length, battleLengths), damage: choice(damage, damageAdjustments),
    adversaries: list(adversaries, rosterRow, byId), environments: readEnvironments(environments),
    countdowns: list(countdowns, countdown, byId), run: run === null ? null : restoreRun(run),
  };
}

export const readEncounter = (yaml) => restoreEncounter(readYaml(yaml));

export function writeEncounter(encounter) {
  const { run, ...prep } = restoreEncounter(encounter);
  return writeYaml(run ? { ...prep, run } : prep);
}

export function encounterFilename(name) {
  const base = name.trim().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/gu, '').slice(0, 90);
  return `${base || 'encounter'}.yaml`;
}
