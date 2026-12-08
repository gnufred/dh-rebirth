export const expansionClasses = ['assassin', 'brawler', 'warlock', 'witch'];

export const volumes = [
  {
    id: 'core', cover: 'rule--action-roll-overview',
    title: ['Core rules', 'Règles de base'],
    intro: ['Read the rules for creating a character, playing a scene, and running the table.', 'Lisez les règles de création de personnage, de jeu et de maîtrise.'],
    chapters: [
      {
        id: 'preparing-for-adventure', title: ['Create a character', 'Créer un personnage'],
        records: ['rule--character-creation', 'rule--mixed-ancestry', 'rule--leveling-up'],
        collections: [
          { id: 'ancestries', title: ['Ancestries', 'Ascendances'], category: 'characters', kinds: ['ancestry'] },
          { id: 'communities', title: ['Communities', 'Communautés'], category: 'characters', kinds: ['community'] },
        ],
      },
      {
        id: 'playing-an-adventure', title: ['Play a scene', 'Jouer une scène'],
        records: ['rule--the-spotlight', 'rule--action-roll-overview', 'rule--hope', 'rule--fear', 'rule--hit-points-damage-thresholds', 'rule--downtime'],
      },
      {
        id: 'running-an-adventure', title: ['Run an encounter', 'Mener une rencontre'],
        records: ['rule--choosing-gm-moves', 'rule--building-balanced-encounters', 'rule--adversary-stat-blocks', 'rule--adapting-environments'],
      },
      {
        id: 'equipment', title: ['Equipment and rewards', 'Équipement et récompenses'],
        collections: [
          { id: 'weapons', title: ['Weapons', 'Armes'], category: 'equipment', kinds: ['weapon'] },
          { id: 'armor', title: ['Armor', 'Armures'], category: 'equipment', kinds: ['armor'] },
          { id: 'treasure', title: ['Equipment and loot', 'Équipement et butin'], category: 'equipment', kinds: ['equipment', 'loot', 'consumable'] },
        ],
      },
    ],
  },
  {
    id: 'hope-and-fear', cover: 'class--witch',
    title: ['Hope & Fear options', 'Options d’Espoir et Peur'],
    intro: ['Explore the additional classes, transformations, and Dread cards released in SRD 2.0.', 'Découvrez les classes, les transformations et les cartes d’Effroi publiées dans le SRD 2.0.'],
    chapters: [
      { id: 'classes', title: ['Classes', 'Classes'], records: expansionClasses.map((id) => 'class--' + id) },
      {
        id: 'transformations', title: ['Transformations', 'Transformations'],
        collections: [{ id: 'transformation-options', title: ['Transformation options', 'Options de transformation'], category: 'characters', kinds: ['transformation'] }],
      },
      { id: 'domains', title: ['Dread domain', 'Domaine d’Effroi'], records: ['domain--dread'] },
    ],
  },
];
