// Only track permanent slots granted by choices in the planner.
export const slotLimit = 12;

export function startingHealthSlots(start, startingHp) {
  const firstAncestry = start.transformation === 'transformation--shapeshifter' ? '' : start.ancestry;
  return {
    hitPoint: startingHp + Number(firstAncestry === 'ancestry--giant'),
    stress: 6 + Number(firstAncestry === 'ancestry--human'),
  };
}

export function addFoundationSlots(slots, subclass) {
  if (subclass === 'subclass--school-of-war') slots.hitPoint++;
  if (subclass === 'subclass--vengeance') slots.stress++;
}
