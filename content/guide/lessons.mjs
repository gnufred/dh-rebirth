export const lessons = [
  {
    id: 'playing',
    title: ['Play at the table', 'Jouer à la table'],
    intro: [
      'Follow a scene from a player’s declaration to the next spotlight. Keep the roll outcomes, damage procedure, and downtime choices within reach.',
      'Suivez une scène de la déclaration d’un personnage au prochain passage sous les projecteurs. Gardez à portée de main les résultats des jets, les dégâts et les choix de repos.',
    ],
    sections: [
      {
        id: 'spotlight', title: ['Start with the scene', 'Commencer par la scène'],
        paragraphs: [
          ['The GM describes what is happening and asks what the characters do. Describe your intent and how you go about it. The GM calls for a roll when the outcome is uncertain and the consequences matter. Otherwise, describe the result and continue.', 'La MJ décrit la situation et demande ce que font les personnages. Dites ce que vous voulez obtenir et comment vous vous y prenez. La MJ demande un jet si l’issue est incertaine et si les conséquences comptent. Sinon, décrivez le résultat et poursuivez.'],
          ['The spotlight goes to whoever is acting in the fiction. In a fight, hand it to another player when their character can make a meaningful move. The GM can take it after a failed roll or a roll with Fear, and can spend Fear to interrupt the players’ flow.', 'Les projecteurs suivent le personnage qui agit dans la fiction. En combat, passez-les à un autre personnage dès qu’il a une occasion d’agir. La MJ peut les prendre après un échec ou un jet avec la Peur, et peut dépenser de la Peur pour reprendre la main.'],
        ],
        records: ['rule--the-spotlight', 'rule--action-roll-overview'],
      },
      {
        id: 'action-roll', title: ['Make an action roll', 'Faire un jet d’action'],
        points: [
          { title: ['Set the stakes', 'Poser les enjeux'], text: ['Agree on the trait and the likely consequences. Declare any Experience or feature you’re using before the roll when its timing calls for it.', 'Convenez du trait et des conséquences probables. Déclarez une Expérience ou une aptitude avant le jet si son moment d’utilisation l’exige.'] },
          { title: ['Roll and add', 'Lancer et additionner'], text: ['Roll the Hope and Fear d12s. Add both results, the trait modifier, and any other bonuses or penalties. A total at least equal to the Difficulty succeeds.', 'Lancez les d12 d’Espoir et de Peur. Additionnez leurs résultats, le modificateur du trait et les autres bonus ou malus. Un total au moins égal à la Difficulté réussit.'] },
          { title: ['Read the higher die', 'Lire le dé le plus élevé'], text: ['The higher Duality Die tells you whether the roll is with Hope or Fear. When the two d12s match, it is a critical success. Gain one Hope and clear one Stress on a critical action roll.', 'Le dé de dualité le plus élevé indique si le jet est avec l’Espoir ou la Peur. Deux résultats identiques donnent une réussite critique. Sur un jet d’action critique, gagnez un Espoir et effacez un Stress.'] },
        ],
        example: { title: ['Cross a broken bridge', 'Franchir un pont brisé'], text: ['Difficulty 14, Agility +2. You roll 6 on Hope and 8 on Fear for a total of 16. You reach the far side, the GM gains one Fear, and a plank gives way behind you.', 'Difficulté 14, Agilité +2. Vous obtenez 6 sur l’Espoir et 8 sur la Peur, soit 16 au total. Vous atteignez l’autre côté, la MJ gagne une Peur et une planche cède derrière vous.'] },
        records: ['rule--action-roll-procedure', 'rule--advantage-disadvantage'],
      },
      {
        id: 'hope-and-fear', title: ['Resolve Hope and Fear', 'Résoudre l’Espoir et la Peur'],
        points: [
          { title: ['Success with Hope', 'Réussite avec l’Espoir'], text: ['You achieve the intended result and gain one Hope.', 'Vous obtenez le résultat voulu et gagnez un Espoir.'] },
          { title: ['Success with Fear', 'Réussite avec la Peur'], text: ['You achieve the result with a complication. The GM gains one Fear.', 'Vous obtenez le résultat avec une complication. La MJ gagne une Peur.'] },
          { title: ['Failure with Hope', 'Échec avec l’Espoir'], text: ['You fall short with a minor consequence and gain one Hope.', 'Vous échouez avec une conséquence mineure et gagnez un Espoir.'] },
          { title: ['Failure with Fear', 'Échec avec la Peur'], text: ['You fall short with a major consequence. The GM gains one Fear.', 'Vous échouez avec une conséquence majeure. La MJ gagne une Peur.'] },
        ],
        paragraphs: [
          ['Say how your character helps and spend one Hope to give an ally a d6 advantage die on their action roll. If several allies help or the roll already has advantage, roll the applicable dice and use the highest one. You can also spend Hope to apply a relevant Experience or use a feature that calls for it.', 'Décrivez votre aide et dépensez un Espoir pour donner un d6 d’avantage à un allié sur son jet d’action. Si plusieurs alliés aident ou si le jet a déjà l’avantage, lancez les dés applicables et gardez le plus élevé. Vous pouvez aussi dépenser de l’Espoir pour une Expérience pertinente ou une aptitude qui en demande.'],
          ['A reaction roll answers an immediate hazard or effect. Resolve it as the effect describes. It generates neither Hope nor Fear, and a critical reaction does not clear Stress or grant Hope.', 'Un jet de réaction répond à un danger ou à un effet immédiat. Résolvez-le comme l’indique cet effet. Il ne génère ni Espoir ni Peur. Un jet de réaction critique n’efface pas de Stress et n’accorde pas d’Espoir.'],
        ],
        records: ['rule--hope-fear', 'rule--reaction-rolls', 'rule--group-action-rolls'],
      },
      {
        id: 'combat', title: ['Attack, move, and apply damage', 'Attaquer, se déplacer et appliquer les dégâts'],
        paragraphs: [
          ['Check range and use the trait printed on the weapon or named by the feature. Compare the attack roll with the target’s Difficulty, or their Evasion if they are a player character. On a hit, roll the listed damage. With a weapon, Proficiency determines the number of dice and you apply the listed flat modifier once.', 'Vérifiez la portée et utilisez le trait indiqué par l’arme ou l’aptitude. Comparez le jet d’attaque à la Difficulté de la cible, ou à son Esquive s’il s’agit d’un PJ. En cas de réussite, lancez les dégâts indiqués. Avec une arme, la Compétence détermine le nombre de dés et le modificateur fixe s’applique une fois.'],
          ['On a critical hit, roll damage as usual and add the maximum possible value of those damage dice. With 2d8+2, dice showing 3 and 5 deal 10 damage on a normal hit or 26 on a critical hit.', 'Sur une attaque critique, lancez les dégâts normalement et ajoutez la valeur maximale des dés de dégâts. Avec 2d8+2, des dés qui donnent 3 et 5 produisent 10 dégâts sur une attaque ordinaire ou 26 sur une attaque critique.'],
          ['For ordinary positive damage, compare the total with the target’s thresholds. Below Major is Minor and marks one Hit Point. At least Major marks two, and at least Severe marks three. A PC can normally mark one Armor Slot to reduce the severity one step. Follow any special damage or armor instructions on the effect.', 'Pour des dégâts positifs ordinaires, comparez le total aux seuils de la cible. Sous le seuil majeur, les dégâts sont mineurs et font cocher un Point de Blessure. Au seuil majeur, on en coche deux, et au seuil grave, trois. Un PJ peut normalement cocher un emplacement d’armure pour réduire la gravité d’un cran. Suivez les indications particulières données par l’effet.'],
          ['In a dangerous scene, relate your movement to the action you describe. Movement up to Close range can usually accompany that action. The GM can call for a roll for longer movement or a difficult route.', 'Dans une scène dangereuse, rattachez votre déplacement à l’action décrite. Un déplacement à Courte portée peut généralement accompagner cette action. La MJ peut demander un jet pour un trajet plus long ou difficile.'],
        ],
        example: { title: ['Use armor after a hit', 'Utiliser l’armure après une attaque'], text: ['Your Major threshold is 8 and Severe is 15. You take 11 damage, so it is Major. Mark an Armor Slot to reduce it to Minor and mark one Hit Point.', 'Vos seuils majeur et grave sont 8 et 15. Vous subissez 11 dégâts, donc des dégâts majeurs. Cochez un emplacement d’armure pour les rendre mineurs, puis cochez un Point de Blessure.'] },
        records: ['rule--attack-rolls', 'rule--critical-damage', 'rule--hit-points-damage-thresholds', 'rule--armor', 'rule--maps-range-and-movement', 'rule--standard-conditions'],
      },
      {
        id: 'rest', title: ['Take a rest and get ready', 'Se reposer et se préparer'],
        paragraphs: [
          ['At the start of a rest, swap cards between your loadout and vault for free. Each player then chooses two downtime moves allowed by that rest. You can choose the same move twice. A short rest can restore some Hit Points, Stress, or armor, while a long rest offers full recovery of the resource you choose.', 'Au début d’un repos, échangez librement des cartes entre votre main et votre caveau. Chaque joueur choisit ensuite deux actions de repos autorisées. Vous pouvez choisir deux fois la même. Un repos court permet de récupérer une partie des Points de Blessure, du Stress ou de l’armure. Lors d’un repos long, vous pouvez récupérer entièrement la ressource choisie.'],
          ['Prepare can earn Hope. A long rest also gives you the option to work on a project with the GM’s approval. Check when your features refresh and when temporary effects expire. After three short rests in a row, the party’s next rest must be a long one.', 'Se préparer peut rapporter de l’Espoir. Un repos long permet aussi de travailler sur un projet avec l’accord de la MJ. Vérifiez quand vos aptitudes se rechargent et quand les effets temporaires expirent. Après trois repos courts de suite, le groupe doit prendre un repos long.'],
        ],
        records: ['rule--downtime', 'rule--stress', 'rule--death'],
        topics: ['domain-cards'],
      },
    ],
    sources: ['srd-46', 'srd-47', 'srd-50', 'srd-52', 'quickstart', 'play-guide'],
    following: ['character-creation', 'domain-cards'],
  },
  {
    id: 'character-creation',
    title: ['Create a character', 'Créer un personnage'],
    intro: ['Build a level 1 character in a single pass, from class and heritage through equipment, Experiences, cards, and party connections.', 'Créez un personnage de niveau 1, de la classe et de l’héritage jusqu’à l’équipement, aux Expériences, aux cartes et aux liens avec le groupe.'],
    sections: [
      {
        id: 'class-and-heritage', title: ['Choose class, subclass, and heritage', 'Choisir la classe, la sous-classe et l’héritage'],
        paragraphs: [
          ['Start with the kind of contribution you want to make in a scene. Your class gives you two domains, a class feature, a Hope feature, and starting Evasion and Hit Points. Take the Foundation card of one subclass and record its Spellcast trait when it has one.', 'Commencez par le rôle que vous aimeriez tenir dans une scène. Votre classe vous donne deux domaines, une aptitude de classe, une aptitude d’Espoir, une Esquive initiale et des Points de Blessure. Prenez la carte de Fondation d’une sous-classe et notez son trait d’incantation si elle en a un.'],
          ['Choose one ancestry and one community to make up your heritage. Discuss how those choices shaped the character’s everyday life. Their abilities stay available alongside your subclass card.', 'Choisissez une ascendance et une communauté qui forment votre héritage. Discutez de leur influence sur la vie quotidienne du personnage. Leurs aptitudes restent disponibles aux côtés de votre carte de sous-classe.'],
        ],
        topics: ['classes'], records: ['rule--character-creation-step-1', 'rule--character-creation-step-2'],
      },
      {
        id: 'traits-and-equipment', title: ['Fill in your traits and equipment', 'Remplir les traits et l’équipement'],
        points: [
          { title: ['Step 3 · Traits', 'Étape 3 · Traits'], text: ['Assign +2, +1, +1, 0, 0, and −1 across Agility, Strength, Finesse, Instinct, Presence, and Knowledge. Give some thought to the trait used by your weapon and any Spellcast rolls.', 'Répartissez +2, +1, +1, 0, 0 et −1 entre Agilité, Force, Finesse, Instinct, Présence et Savoir. Pensez au trait utilisé par votre arme et à celui de vos jets d’incantation.'] },
          { title: ['Step 4 · Starting values', 'Étape 4 · Valeurs initiales'], text: ['Copy Evasion and Hit Points from the class sheet. Start at level 1 with six Stress slots, two Hope, and Proficiency 1.', 'Recopiez l’Esquive et les Points de Blessure de la fiche de classe. Commencez au niveau 1 avec six cases de Stress, deux Espoirs et une Compétence de 1.'] },
          { title: ['Step 5 · Equipment', 'Étape 5 · Équipement'], text: ['Pick starting weapons and armor. Note the weapon’s trait, range, damage, and burden. Add your level to the armor’s base thresholds, then record its Armor Score and available slots.', 'Choisissez vos armes et votre armure de départ. Notez le trait, la portée, les dégâts et l’encombrement de l’arme. Ajoutez votre niveau aux seuils de base de l’armure, puis notez sa valeur d’armure et ses emplacements disponibles.'] },
        ],
        records: ['rule--character-creation-step-3', 'rule--character-creation-step-4', 'rule--character-creation-step-5'],
      },
      {
        id: 'background-and-connections', title: ['Give the character a place in the party', 'Ancrer le personnage dans le groupe'],
        paragraphs: [
          ['Use a background prompt to decide what mattered to the character before the adventure. Write two Experiences with a +2 modifier each. Describe a genuine background, such as a dockside messenger or a keeper of storm lanterns, that can apply when the fiction gives you a reason to use it.', 'Servez-vous d’une question de passé pour décider ce qui comptait pour le personnage avant l’aventure. Notez deux Expériences à +2 chacune. Ancrez-les dans son histoire, par exemple messager du port ou gardien des lanternes de tempête, afin de les employer quand la fiction s’y prête.'],
          ['Take two level 1 domain cards from the two domains of your class. You may take both from one domain. Share the concept and ask other players a connection question so the group starts with something at stake together.', 'Prenez deux cartes de niveau 1 parmi les deux domaines de votre classe. Vous pouvez prendre les deux dans le même domaine. Présentez votre personnage et posez une question de lien à un autre joueur pour que le groupe commence avec un enjeu partagé.'],
        ],
        example: { title: ['Build a first-session Bard', 'Créer un barde pour la première séance'], text: ['A Troubadour who was a dockside messenger can favor Presence for their subclass’s Spellcast rolls, then consider one level 1 Grace card and one level 1 Codex grimoire. Ask the table which other character once carried a message for them.', 'Un troubadour qui a été messager du port peut privilégier la Présence pour l’incantation, puis envisager une carte de Grâce et un grimoire du Codex de niveau 1. Demandez qui, parmi les autres personnages, a déjà porté un message à sa place.'] },
        records: ['rule--character-creation-step-6', 'rule--character-creation-step-7', 'rule--character-creation-step-8', 'rule--character-creation-step-9'],
        topics: ['class--bard'],
      },
    ],
    sources: ['srd-4', 'srd-7', 'core-sheets', 'downloads', 'session-zero'],
    following: ['classes', 'domain-cards'],
  },
  {
    id: 'domain-cards',
    title: ['Use domain cards', 'Utiliser les cartes de domaine'],
    intro: ['Pick useful starting cards, recognize when you can use them, and manage the five slots that stay active during play.', 'Choisissez vos premières cartes, repérez quand vous pouvez les jouer et gérez les cinq emplacements actifs pendant la partie.'],
    sections: [
      {
        id: 'reading-a-card', title: ['Read a card before you need it', 'Lire une carte avant d’en avoir besoin'],
        points: [
          { title: ['Level and domain', 'Niveau et domaine'], text: ['The level sets when you can normally select it. You need access to its domain. Multiclass domain cards have a separate half-level limit.', 'Le niveau indique quand vous pouvez normalement la choisir. Vous devez avoir accès à son domaine. Les cartes d’un domaine de multiclassage sont soumises à une limite de demi-niveau.'] },
          { title: ['Ability, spell, or grimoire', 'Aptitude, sort ou grimoire'], text: ['The type matters when an effect refers to spells or abilities. A Codex grimoire gives you several effects from one card. Read the chosen effect for its trigger, target, cost, roll, and duration.', 'Le type compte si un effet vise les sorts ou les aptitudes. Un grimoire du Codex réunit plusieurs effets sur une même carte. Lisez l’effet choisi pour connaître son déclencheur, sa cible, son coût, son jet et sa durée.'] },
          { title: ['Recall Cost', 'Coût de rappel'], text: ['This is the Stress cost to move the card out of your vault outside the free swaps at a rest. Read the effect separately for any Hope or Stress it costs to use.', 'C’est le coût en Stress pour sortir la carte du caveau hors des échanges gratuits du repos. Lisez aussi l’effet lui-même pour connaître son éventuel coût en Espoir ou en Stress.'] },
        ],
        records: ['rule--domain-card-anatomy'], topics: ['domains'],
      },
      {
        id: 'loadout-and-vault', title: ['Plan your loadout and vault', 'Préparer sa main et son caveau'],
        paragraphs: [
          ['Your loadout holds up to five acquired domain cards you can use now. Keep the rest in your vault. Your subclass, ancestry, and community cards stay available in addition to those five slots. At the start of a rest, move cards between the loadout and vault freely.', 'Votre main contient jusqu’à cinq cartes de domaine acquises que vous pouvez utiliser actuellement. Les autres vont au caveau. Les cartes de sous-classe, d’ascendance et de communauté restent disponibles en plus de ces cinq emplacements. Au début d’un repos, échangez librement les cartes entre votre main et votre caveau.'],
          ['If the scene requires a vault card now, mark its Recall Cost in Stress to bring it into your loadout. If all five slots are filled, put one of the active cards into the vault as part of the swap. Then resolve the card’s effect using its own timing.', 'Si la scène exige maintenant une carte de votre caveau, cochez son prix de rappel en Stress pour la ramener en main. Si vos cinq emplacements sont occupés, replacez une carte active dans le caveau pendant l’échange. Résolvez ensuite l’effet selon son propre moment d’utilisation.'],
        ],
        example: { title: ['Change the plan mid-scene', 'Changer de plan en cours de scène'], text: ['You have a full loadout and a card with Recall Cost 2 in the vault. To bring it in without resting, mark two Stress and move one active card to the vault. A cost in the new card’s effect still applies when you use it.', 'Votre main est pleine et une carte de votre caveau a un prix de rappel de 2. Pour la mettre en main sans vous reposer, cochez deux Stress et envoyez une carte active au caveau. Les coûts inscrits dans l’effet de la nouvelle carte s’appliquent lorsque vous la jouez.'] },
        records: ['rule--loadout-vault', 'rule--downtime'],
      },
      {
        id: 'choose-a-pair', title: ['Choose cards for different situations', 'Choisir des cartes pour plusieurs situations'],
        paragraphs: [
          ['For your first two cards, think of a problem you expect to face often and another where your class alone gives you fewer options. Read the level 1 cards in both domains and compare their triggers. A passive effect can be useful when your other card already depends on Hope or Stress.', 'Pour vos deux premières cartes, pensez à une situation fréquente et à une autre où votre classe vous donne moins d’options. Lisez les cartes de niveau 1 des deux domaines et comparez leurs déclencheurs. Un effet passif peut être précieux si votre autre carte demande déjà de l’Espoir ou du Stress.'],
          ['At higher levels, compare the cards you use every session with situational cards you can recall or prepare for a particular mission. If a feature counts cards from a specific domain in your loadout, check how a swap changes that count.', 'À plus haut niveau, distinguez les cartes utilisées à chaque séance de celles que vous rappelez ou préparez pour une mission précise. Si une aptitude compte les cartes d’un domaine dans votre main, vérifiez l’effet de chaque échange sur ce total.'],
        ],
        topics: ['domains', 'advancement'],
      },
    ],
    sources: ['srd-7', 'srd-206', 'core-domain-reader', 'hope-domain-reader'],
    following: ['domains', 'advancement'],
  },
  {
    id: 'advancement',
    title: ['Advance and multiclass', 'Progresser et se multiclasser'],
    intro: ['Use the character sheet to level up in order, then decide when you want a stronger subclass or a second class alongside it.', 'Suivez la fiche pour monter de niveau dans l’ordre, puis choisissez quand approfondir votre sous-classe ou ajouter une deuxième classe.'],
    sections: [
      {
        id: 'tiers', title: ['Find your new tier', 'Repérer son nouveau palier'],
        points: [
          { title: ['Tier 1 · Level 1', 'Palier 1 · Niveau 1'], text: ['This is your starting tier, with your Foundation card and two level 1 domain cards.', 'C’est votre palier de départ, avec votre carte de Fondation et deux cartes de domaine de niveau 1.'] },
          { title: ['Tier 2 · Levels 2–4', 'Palier 2 · Niveaux 2 à 4'], text: ['At level 2, add a new +2 Experience and increase Proficiency by one.', 'Au niveau 2, ajoutez une Expérience à +2 et augmentez la Compétence d’un point.'] },
          { title: ['Tier 3 · Levels 5–7', 'Palier 3 · Niveaux 5 à 7'], text: ['At level 5, add a new +2 Experience, increase Proficiency by one, and clear the marks on previously increased traits.', 'Au niveau 5, ajoutez une Expérience à +2, augmentez la Compétence d’un point et effacez les marques sur les traits déjà améliorés.'] },
          { title: ['Tier 4 · Levels 8–10', 'Palier 4 · Niveaux 8 à 10'], text: ['At level 8, add a new +2 Experience, increase Proficiency by one, and clear those trait marks again.', 'Au niveau 8, ajoutez une Expérience à +2, augmentez la Compétence d’un point et effacez de nouveau ces marques de trait.'] },
        ],
        records: ['rule--leveling-up'],
      },
      {
        id: 'level-up', title: ['Take the four leveling steps', 'Suivre les quatre étapes de progression'],
        points: [
          { title: ['1 · Tier achievements', '1 · Gains de palier'], text: ['Record any achievements for entering the new tier.', 'Notez les gains liés à votre entrée dans un nouveau palier.'] },
          { title: ['2 · Advancements', '2 · Améliorations'], text: ['Use two advancement slots, choosing from your current tier or below. Respect unused boxes, paired boxes, and limits marked on the sheet.', 'Utilisez deux emplacements d’amélioration, dans votre palier actuel ou un palier inférieur. Respectez les cases disponibles, les cases liées et les limites de la fiche.'] },
          { title: ['3 · Damage thresholds', '3 · Seuils de dégâts'], text: ['Raise your damage thresholds by one for the new level.', 'Augmentez vos seuils de dégâts d’un point pour le nouveau niveau.'] },
          { title: ['4 · Domain card', '4 · Carte de domaine'], text: ['Take a new eligible domain card at your level or below. You may also exchange a card you already have for a different eligible card at the exchanged card’s level or below.', 'Prenez une nouvelle carte de domaine accessible de votre niveau ou moins. Vous pouvez aussi échanger une carte acquise contre une autre carte accessible du niveau de la carte échangée ou moins.'] },
        ],
        example: { title: ['Go from level 4 to level 5', 'Passer du niveau 4 au niveau 5'], text: ['Enter Tier 3 and record its achievements. Choose your two advancements, then raise both damage thresholds by one. Finally add one eligible card of level 5 or lower to the loadout or vault.', 'Entrez au palier 3 et notez ses gains. Choisissez vos deux améliorations, puis augmentez chacun de vos deux seuils de dégâts d’un point. Enfin, ajoutez une carte accessible de niveau 5 ou moins à votre main ou à votre caveau.'] },
        records: ['rule--leveling-up'],
      },
      {
        id: 'subclass-or-multiclass', title: ['Deepen a subclass or multiclass', 'Approfondir une sous-classe ou se multiclasser'],
        paragraphs: [
          ['Your Foundation comes from character creation. An upgraded subclass card gives you the next stage in order, Specialization then Mastery. Follow the tier restrictions and cross-outs shown on the sheet when choosing between a subclass upgrade and multiclassing.', 'La Fondation vient de la création du personnage. Une carte de sous-classe améliorée vous donne l’étape suivante dans l’ordre, Spécialisation puis Maîtrise. Respectez les restrictions de palier et les cases à barrer lorsque vous choisissez entre cette amélioration et le multiclassage.'],
          ['From level 5, multiclassing can give you another class’s class feature, one of its domains, and a Foundation card from one of its subclasses. It uses two advancement slots. When gaining a card from that added domain, its level can be at most half your current level rounded up. Your original domain choices still use your full level.', 'À partir du niveau 5, le multiclassage peut vous donner l’aptitude de classe d’une autre classe, l’un de ses domaines et une carte de Fondation de l’une de ses sous-classes. Il utilise deux emplacements d’amélioration. Une carte du domaine ajouté peut atteindre la moitié de votre niveau actuel, arrondie au supérieur. Vos domaines d’origine utilisent toujours votre niveau entier.'],
        ],
        example: { title: ['Check a multiclass card at level 5', 'Vérifier une carte de multiclassage au niveau 5'], text: ['Half of level 5 rounded up is 3. If you have just added a new domain through multiclassing, you can choose a card from that domain of level 3 or below when you gain a domain card.', 'La moitié du niveau 5 arrondie au supérieur vaut 3. Si vous venez d’ajouter un domaine par multiclassage, vous pouvez y choisir une carte de niveau 3 ou moins quand vous obtenez une carte de domaine.'] },
        records: ['rule--multiclassing'], topics: ['classes', 'domains'],
      },
    ],
    sources: ['srd-53', 'srd-54', 'additional-sheets'],
    following: ['classes', 'domain-cards'],
  },
];
