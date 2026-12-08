// Normalize common mixed-language phrases left by the offline translation model.
// The project’s human-reviewed overrides take precedence over this pass.
const traits = {
  strength: 'Force', force: 'Force',
  agility: 'Agilité', agilité: 'Agilité',
  finesse: 'Finesse',
  instinct: 'Instinct', instint: 'Instinct',
  presence: 'Présence', présence: 'Présence',
  knowledge: 'Savoir', connaissances: 'Savoir', connaissance: 'Savoir', savoir: 'Savoir',
};
const traitNames = Object.keys(traits).join('|');
const mechanics = {
  Restrained: 'Bloqué', Vulnerable: 'Vulnérable', Grappled: 'Agrippé', Stunned: 'Étourdi', Shaken: 'Ébranlé',
  Dread: 'Effroi', Strength: 'Force', Agility: 'Agilité', Knowledge: 'Savoir',
};
const englishMechanics = new RegExp(`\\b(?:${Object.keys(mechanics).join('|')})\\b`, 'gu');
const roll = 'roll|rouleau';
const spellcast = 'sp[eo]llcast|scellcast';
const traitComplement = (trait) => `${trait === 'Agilité' || trait === 'Instinct' ? 'd’' : 'de '}${trait}`;

const names = [
  [/\b(?:Duality Dice|Dices? (?:de Dualit[ée]|de dualité)|Dies? de Dualit[ée])\b/giu, 'Dés de dualité'],
  [/(?:Hope Die|Espoir Die|Dé (?:de l[’']espoir|de Hope))/giu, 'Dé d’Espoir'],
  [/(?:Fear Die|Peur Die|Dé (?:de la peur|de Fear))/giu, 'Dé de Peur'],
  [/\b(?:Hit Points?|points? touchés?|points? de frappe|points? de vie)\b/giu, (term) => /points\b/iu.test(term) ? 'Points de Blessure' : 'Point de Blessure'],
  [/\bHP\b/gu, 'PB'],
  [new RegExp(`\\b(?:${spellcast}) (?:${roll})(s|x)?\\b`, 'giu'), (_, plural) => `jet${plural ? 's' : ''} d’Incantation`],
  [new RegExp(`\\b(?:${roll})(s|x)? (?:de )?(?:${spellcast})\\b`, 'giu'), (_, plural) => `jet${plural ? 's' : ''} d’Incantation`],
  [new RegExp(`\\b(?:caractère|traits?) (?:${spellcast})\\b`, 'giu'), (match) => match.toLowerCase().startsWith('traits ') ? 'traits d’Incantation' : 'trait d’Incantation'],
  [new RegExp(`\\b(${traitNames})( réaction| reaction)? (?:${roll})(s|x)?\\b`, 'giu'), (_, trait, reaction, plural) => `jet${plural ? 's' : ''}${reaction ? ' de réaction' : ''} ${traitComplement(traits[trait.toLowerCase()])}`],
  [new RegExp(`\\b(?:${roll})(s|x)? (?:de |d[’'])?(${traitNames})\\b`, 'giu'), (_, plural, trait) => `jet${plural ? 's' : ''} ${traitComplement(traits[trait.toLowerCase()])}`],
  [/\b(?:Tag Team Rolls?|rouleaux? de groupe en duo)\b/giu, (match) => /(?:rolls|rouleaux)\b/iu.test(match) ? 'jets d’Équipe' : 'jet d’Équipe'],
  [/\b(?:Attack Rolls?|rouleaux? d[’']attaque)\b/giu, (match) => /(?:rolls|rouleaux)\b/iu.test(match) ? 'jets d’attaque' : 'jet d’attaque'],
  [/\b(?:Damage Rolls?|rouleaux? (?:de dégâts|de dommages))\b/giu, (match) => /(?:rolls|rouleaux)\b/iu.test(match) ? 'jets de dégâts' : 'jet de dégâts'],
  [/\b(?:Reaction Rolls?|rouleaux? (?:de|d[’'])\s*réaction)\b/giu, (match) => /(?:rolls|rouleaux)\b/iu.test(match) ? 'jets de réaction' : 'jet de réaction'],
  [/\b(?:Action Rolls?|rouleaux? (?:d[’']action|de l[’']action))\b/giu, (match) => /(?:rolls|rouleaux)\b/iu.test(match) ? 'jets d’action' : 'jet d’action'],
  [/\bRoll(?:s|-s)?\b/giu, (match) => /s$/iu.test(match) ? 'jets' : 'jet'],
  [englishMechanics, (term) => mechanics[term]],
  [/\b([Uu])ne jet\b/gu, '$1n jet'],
  [/\bla [Rr]olle (?:Spellcast|d[’']Incantation)\b/gu, 'le jet d’Incantation'],
  [/\b(?:Prix|Coût) de rappel(?=[\s:.,]|$)/giu, 'Coût de rappel'],
  [/\b[Mm]inions? (?=\(\d+\))/gu, 'Sbire '],
  [/\b(?:Corps à corps|Melee)\b/gu, 'Mêlée'],
  [/(?:(?:dans la gamme|à l[’']intérieur de la portée de|dans la portée de)\s+)?\bVery Close\b(?:\s+range)?/gu, 'à Très courte portée'],
  [/(?:(?:dans la gamme|à l[’']intérieur de la portée de|dans la portée de)\s+)?\bVery Far\b(?:\s+range)?/gu, 'à Très longue portée'],
  [/(?:(?:dans la gamme|à l[’']intérieur de la portée de|dans la portée de)\s+)?\bClose\b(?:\s+range)?/gu, 'à Courte portée'],
  [/(?:(?:dans la gamme|à l[’']intérieur de la portée de|dans la portée de)\s+)?\bFar\b(?:\s+range)?/gu, 'à Longue portée'],
  [/\b(?:à|dans(?: la gamme)?) à ((?:Très )?(?:[Cc]ourte|[Ll]ongue) portée)/gu, 'à $1'],
  [/\b(portée|Mêlée) [Rr]ange\b/gu, '$1'],
  [/\b([Ll]e|[Aa]u|[Dd]u) parti\b/gu, '$1 groupe'],
  [/\bHope\b/gu, 'Espoir'],
  [/\bFear\b/gu, 'Peur'],
  [/\bGM\b/gu, 'MJ'],
  [/\bPCs?\b/gu, 'PJ'],
  [/\bune Emplacement/gu, 'un Emplacement'],
  [/\bmarquer ((?:(?:un|une|des|\d+) )?(?:Stress|PB|Points? de Blessure|Emplacements? d[’']armure))/giu, 'cocher $1'],
  [/\bMarquez ((?:(?:un|une|des|\d+) )?(?:Stress|PB|Points? de Blessure|Emplacements? d[’']armure))/gu, 'Cochez $1'],
  [/\bmarque(nt)? ((?:(?:un|une|des|\d+) )?(?:Stress|PB|Points? de Blessure|Emplacements? d[’']armure))/giu, 'coche$1 $2'],
];

export function polishFrench(value) {
  const cleaned = value.replaceAll('▁', ' ').replace(/ {2,}/gu, ' ').trim();
  return names.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), cleaned);
}
