import { addFoundationSlots, slotLimit, startingHealthSlots } from './health-slots.js';
import { isVaultOnly } from './loadout.js';
import { achievementLevels, experienceChoices, levelNumbers, tierForLevel, tierLimits, traits } from './plan.js';

const advancementBoxes = {
  traits: 3, hitPoint: 2, stress: 2, experiences: 1, domainCard: 1, evasion: 1,
  subclass: 1, proficiency: 1, multiclass: 1, comboDie: 1,
};
const higherTier = ['subclass', 'proficiency', 'multiclass'];
const cost = (type) => type === 'proficiency' || type === 'multiclass' ? 2 : 1;
const optionId = (type, tier) => `${type}:${tier}`;
const upgradeStages = ['specialization', 'mastery'];
const classId = (subclass) => `class--${subclass.meta.class}`;

export function indexBuildCards(cards) {
  const all = new Map(cards.map((card) => [card.id, card]));
  const byKind = new Map();
  for (const card of cards) {
    if (!byKind.has(card.kind)) byKind.set(card.kind, []);
    byKind.get(card.kind).push(card);
  }
  const ofKind = (kind) => byKind.get(kind) ?? [];
  return {
    all, ofKind,
    subclasses: (id) => ofKind('subclass').filter((card) => classId(card) === id),
    primaryWeapons: [...ofKind('weapon').filter(({ meta }) => meta.category === 'primary'), ...ofKind('equipment')],
    secondaryWeapons: ofKind('weapon').filter(({ meta }) => meta.category === 'secondary'),
  };
}

function isPair(values, choices) {
  return values[0] !== values[1] && values.every((value) => choices.includes(value));
}

function allocationOptions({ tier, level, remaining, boxesUsed, availableTraits, experiences, improvements, multiclass,
  multiclassOptions, brawler, cards, healthSlots }) {
  return Object.entries(advancementBoxes).flatMap(([type, count]) =>
    [tier, tier - 1, tier - 2].flatMap((boxTier) => {
      const id = optionId(type, boxTier);
      const usesLeft = count - (boxesUsed.get(id) ?? 0);
      if (boxTier < 2 || cost(type) > remaining || !usesLeft || higherTier.includes(type) && boxTier < 3) return [];
      if (type === 'traits' && availableTraits.length < 2 || type === 'experiences' && experiences.length < 2) return [];
      if ((type === 'hitPoint' || type === 'stress') && healthSlots[type] >= slotLimit) return [];
      if (type === 'subclass' && (!improvements.length || multiclass?.tier === boxTier)) return [];
      if (type === 'multiclass' && (multiclass || !multiclassOptions.length || boxesUsed.has(optionId('subclass', boxTier)))) return [];
      if (type === 'comboDie' && (!brawler || boxTier !== tier)) return [];
      const cardLimit = type === 'domainCard' ? Math.min(level, tierLimits[boxTier]) : null;
      if (cardLimit && !cards.some(({ meta }) => meta.level <= cardLimit)) return [];
      return [{ id, type, tier: boxTier, cost: cost(type), usesLeft, cardLimit }];
    }));
}

function eligibleCards(catalogue, domains, multiclass, owned, level) {
  if (!domains.length && !multiclass?.domain) return [];
  return catalogue.ofKind('domain-card').filter(({ id, meta }) => !owned.has(id) && meta.level <= level
    && (domains.includes(meta.domain) || meta.domain === multiclass?.domain && meta.level <= Math.ceil(level / 2)))
    .sort((a, b) => a.meta.level - b.meta.level);
}

function takeCard(options, value, owned) {
  const selected = options.find(({ id }) => id === value);
  if (selected) owned.set(selected.id, selected);
  return { options, selected, invalid: Boolean(value && !selected) };
}

export function planProgression(plan, catalogue) {
  const start = plan.level1;
  const primaryClass = catalogue.ofKind('class').find((card) => card.id === start.class);
  const foundation = catalogue.subclasses(primaryClass?.id).find((card) => card.id === start.subclass);
  const domains = primaryClass?.meta.domains ?? [];
  const multiclassOptions = primaryClass ? catalogue.ofKind('class').filter((card) =>
    card.id !== primaryClass.id && card.meta.domains?.length && catalogue.subclasses(card.id).length) : [];
  const owned = new Map();
  const boxesUsed = new Map();
  const subclassStages = new Map(foundation ? [[foundation.id, 0]] : []);
  const healthSlots = startingHealthSlots(start, primaryClass?.meta.startingHp ?? 0);
  addFoundationSlots(healthSlots, foundation?.id);
  const knowledge = 'subclass--school-of-knowledge';
  let marked = new Set();
  let multiclass = null;
  const startingCards = (id) => takeCard(eligibleCards(catalogue, domains, null, owned, 1), id, owned);
  const starting = {
    primaryClass, foundation, domains,
    domainCards: start.domainCards.map((id) => startingCards(id)),
    bonusCards: foundation?.id === knowledge ? [startingCards(start.bonusCards[0])] : [],
    acquired: [...owned.values()],
  };

  const levels = levelNumbers.slice(1).map((level) => {
    const tier = tierForLevel(level);
    const achievement = achievementLevels.includes(level);
    const row = plan.levels[level];
    const experiences = experienceChoices(plan, level);
    const previouslyOwned = [...owned.values()].filter(({ id }) => !isVaultOnly(id));
    const resetTraits = level === 5 || level === 8;
    if (resetTraits) marked = new Set();
    let remaining = 2;
    let bonusCards = 0;
    const cardOptions = () => eligibleCards(catalogue, domains, multiclass, owned, level);
    const chooseCard = (value, options = cardOptions()) => takeCard(options, value, owned);

    const advancements = row.advancements.map((choice) => {
      const improvements = [...subclassStages].flatMap(([id, stage]) => stage < 2
        ? [{ card: catalogue.all.get(id), stage: upgradeStages[stage] }] : []);
      const availableTraits = traits.filter((trait) => !marked.has(trait));
      const cards = cardOptions();
      const options = allocationOptions({
        tier, level, remaining, boxesUsed, availableTraits, experiences, improvements, multiclass,
        multiclassOptions, cards, healthSlots,
        brawler: primaryClass?.id === 'class--brawler' || multiclass?.class === 'class--brawler',
      });
      const option = options.find(({ id }) => id === optionId(choice.type, choice.tier));
      const view = { options, availableTraits, availableCards: cards, improvements, selected: null, invalid: '', upgrade: null, domainCard: null };
      if (!choice.type) return view;
      if (!option) {
        view.invalid = 'advancementUnavailable';
        return view;
      }

      if (choice.type === 'traits') {
        if (isPair(choice.traits, availableTraits)) choice.traits.forEach((trait) => marked.add(trait));
        else view.invalid = 'chooseTraits';
      }
      if (choice.type === 'domainCard') {
        view.domainCard = chooseCard(choice.card, cards.filter(({ meta }) => meta.level <= option.cardLimit));
        if (!view.domainCard.selected) view.invalid = 'chooseExtraCard';
      }
      if (choice.type === 'experiences' && !isPair(choice.experiences, experiences.map(({ id }) => id))) {
        view.invalid = 'chooseExperiences';
      }
      if (choice.type === 'subclass') {
        const upgrade = improvements.find(({ card }) => card.id === choice.subclass);
        if (upgrade) {
          const id = upgrade.card.id;
          subclassStages.set(id, subclassStages.get(id) + 1);
          view.upgrade = upgrade;
          if (id === knowledge) bonusCards++;
        } else view.invalid = 'chooseSubclassUpgrade';
      }
      if (choice.type === 'multiclass') {
        const addedClass = multiclassOptions.find((card) => card.id === choice.class);
        const domain = addedClass?.meta.domains?.find((id) => id === choice.domain);
        const newFoundation = catalogue.subclasses(addedClass?.id).find((card) => card.id === choice.subclass);
        if (addedClass && domain && newFoundation) {
          multiclass = { tier: choice.tier, class: addedClass.id, domain };
          subclassStages.set(newFoundation.id, 0);
          addFoundationSlots(healthSlots, newFoundation.id);
          if (newFoundation.id === knowledge) bonusCards++;
        } else view.invalid = 'completeMulticlass';
      }
      if (!view.invalid) {
        boxesUsed.set(option.id, (boxesUsed.get(option.id) ?? 0) + 1);
        remaining -= option.cost;
        if (choice.type === 'hitPoint' || choice.type === 'stress') healthSlots[choice.type]++;
        view.selected = option;
      }
      return view;
    });

    const bonusPicks = Array.from({ length: bonusCards }, (_, index) => chooseCard(row.bonusCards[index]));
    const domainCard = chooseCard(row.domainCard);
    const outgoing = previouslyOwned.find((card) => card.id === row.exchange.from);
    const exchange = outgoing ? chooseCard(row.exchange.to, cardOptions().filter(({ meta }) => meta.level <= outgoing.meta.level)) : null;
    if (exchange?.selected) owned.delete(outgoing.id);

    return {
      level, tier, achievement, resetTraits, remaining, experiences, advancements, previouslyOwned, domainCard, exchange,
      invalidExchange: Boolean(row.exchange.from && !outgoing),
      bonusCards: bonusPicks, acquired: [...owned.values()],
    };
  });
  return { starting, levels, multiclassOptions, acquired: [...owned.values()] };
}
