export const loadoutSize = 5;

const permanentlyVaulted = new Set(['domain-card--vitality', 'domain-card--master-of-the-craft']);

export function isVaultOnly(id) {
  return permanentlyVaulted.has(id);
}

export function planLoadout(acquired, loadout) {
  const playable = acquired.filter(({ id }) => !isVaultOnly(id));
  const loaded = new Set();
  const slots = loadout.map((value, index) => {
    const options = playable.filter(({ id }) => !loadout.some((other, position) => position !== index && id === other));
    const invalid = Boolean(value && !options.some(({ id }) => id === value));
    if (value && !invalid) loaded.add(value);
    return { value, options, invalid };
  });
  return { slots, count: loaded.size, vault: acquired.filter(({ id }) => !loaded.has(id)) };
}
