import { isYamlFile, maxYamlBytes, readYaml, writeYaml } from '../yaml-file.js';
import { newPlan } from './plan.js';

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
export const maxPlanBytes = maxYamlBytes;
export const isPlanFile = isYamlFile;

function restoreFields(defaults, value) {
  if (value === undefined) return defaults;
  if (Array.isArray(defaults) && Array.isArray(value) && value.length <= defaults.length) {
    return defaults.map((item, index) => restoreFields(item, value[index]));
  }
  if (isRecord(defaults) && isRecord(value)) {
    return Object.fromEntries(Object.entries(defaults).map(([key, item]) => [
      key, restoreFields(item, Object.hasOwn(value, key) ? value[key] : undefined),
    ]));
  }
  if (defaults === null && (value === null || [-1, 0, 1, 2].includes(value))) return value;
  if (['string', 'boolean'].includes(typeof defaults) && typeof value === typeof defaults) return value;
  if (typeof defaults === 'number' && Number.isInteger(value)) return value;
  throw new Error('Invalid character plan field');
}

export function restorePlan(value) {
  if (!isRecord(value) || value.version !== 1) throw new Error('Unsupported character plan version');
  return restoreFields(newPlan(), value);
}

function compact(value) {
  if (Array.isArray(value)) {
    const items = value.map(compact);
    while (items.length && items.at(-1) === undefined) items.pop();
    return items.length ? items.map((item, index) => item ?? (typeof value[index] === 'string' ? '' : {})) : undefined;
  }
  if (isRecord(value)) {
    const entries = Object.entries(value).flatMap(([key, item]) => {
      const saved = compact(item);
      return saved === undefined ? [] : [[key, saved]];
    });
    return entries.length ? Object.fromEntries(entries) : undefined;
  }
  return value === '' || value === null || value === false ? undefined : value;
}

export function writePlan(plan) {
  // Empty advancement objects have an unset tier represented by zero.
  const levels = Object.fromEntries(Object.entries(plan.levels).map(([level, row]) => [
    level, { ...row, advancements: row.advancements.map((choice) => choice.type ? choice : {}) },
  ]));
  return writeYaml(compact({ ...plan, levels }));
}

export function readPlan(text) {
  return restorePlan(readYaml(text));
}
