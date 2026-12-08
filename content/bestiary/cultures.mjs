const source = (label, url) => ({ label, url });
const beowulf = source('Beowulf · The Hoard and the Dragon', 'https://www.gutenberg.org/cache/epub/16328/pg16328-images.html');
const grimm = source('Brothers Grimm · Rumpelstiltskin', 'https://www.gutenberg.org/files/2591/2591-h/2591-h.htm');
const odyssey = source('Homer · Odyssey, Book XII', 'https://www.gutenberg.org/files/1727/1727-h/1727-h.htm');
const edda = source('Snorri Sturluson · The Younger Edda', 'https://www.gutenberg.org/ebooks/18947');
const dryads = source('Ovid · Metamorphoses, Book VIII', 'https://www.gutenberg.org/cache/epub/26073/Met_VIII-XI.html');
const dracula = source('Bram Stoker · Dracula', 'https://www.gutenberg.org/ebooks/345');
const dullahan = source('T. Crofton Croker · Fairy Legends and Traditions of the South of Ireland', 'https://www.gutenberg.org/ebooks/39752');
const frankenstein = source('Mary Shelley · Frankenstein', 'https://www.gutenberg.org/ebooks/84');
const codex = source('Digital Florentine Codex · Book 11, folio 70v', 'https://florentinecodex.getty.edu/book/11/folio/70v');
const babaYaga = source('W. R. S. Ralston · Russian Folk-Tales', 'https://www.gutenberg.org/ebooks/22373');
const pyrates = source('A General History of the Pyrates · The Company of Bartholomew Roberts', 'https://www.gutenberg.org/ebooks/40580');
const hesiod = source('Hesiod · Theogony', 'https://www.gutenberg.org/cache/epub/348/pg348-images.html');

export const cultures = [
  {
    id: 'dragon-lineages', title: ['Dragon Lineages', 'Lignées draconiques'], cover: 'ruby-dragon',
    members: `dragon-knight dragon-mother-mitera drake ruby-dragon volcanic-dragon-ashen-tyrant volcanic-dragon-molten-scourge
      volcanic-dragon-obsidian-predator wyrmfiend wyrmlings wyvern young-fire-dragon young-ice-dragon sandwyrm`,
    intro: ['Broods, hoards, and the people drawn into a dragon’s orbit.', 'Couvées, trésors et gens qui gravitent autour des dragons.'],
    game: ['The bestiary describes drakes as kin willing to serve dragons. Wyrmlings are newly hatched dragons, while wyrmfiends owe their existence to dragon magic. The Dragon Knight offers a mortal counterpart.',
      'Le bestiaire décrit les drakes comme des cousins disposés à servir les dragons. Les dragonneaux viennent d’éclore, tandis que les wyrmfiends doivent leur existence à la magie draconique. Le chevalier-dragon offre un pendant mortel.'],
    lore: ['In Beowulf, the dragon keeps watch over a buried hoard. The theft of one cup turns a hidden lair into a problem for the whole kingdom.',
      'Dans Beowulf, le dragon veille sur un trésor enfoui. Le vol d’une seule coupe transforme un repaire secret en problème pour tout le royaume.'],
    table: ['Make the hoard a family archive. A young dragon learns which objects it must guard, drakes patrol the routes between nests, and a knight negotiates safe passage. Who gets to decide when an heir can give a treasure away?',
      'Faites du trésor des archives familiales. Un jeune dragon apprend quels objets protéger, les drakes patrouillent entre les nids et un chevalier négocie le passage. Qui décide du moment où un héritier peut offrir un trésor ?'],
    sources: [beowulf],
  },
  {
    id: 'restless-dead', title: ['Tombs and Restless Dead', 'Tombeaux et morts sans repos'], cover: 'entombed-empress',
    members: `arch-necromancer brawny-zombie catrin chaos-skull entombed-cat-beast entombed-elite-guard entombed-empress
      entombed-necropriest entombed-skin-beetles entombed-stonemason ghastly-legion harbinger-of-death hive-walker
      mortal-hunter patchwork-zombie-hulk perfected-zombie rotted-zombie shambling-zombie skeleton-archer skeleton-dredge
      skeleton-knight skeleton-warrior zombie-legion zombie-pack`,
    intro: ['Buried courts, reanimated soldiers, and the duties death leaves behind.', 'Cours ensevelies, soldats réanimés et devoirs qui survivent à la mort.'],
    game: ['The Entombed Empress still has an elite guard and a necropriest charged with preserving her. The stonemason was sealed in with her. Elsewhere, skeletons fill martial roles and zombies range from scattered packs to legions.',
      'L’impératrice ensevelie dispose encore d’une garde d’élite et d’un nécroprêtre chargé de la préserver. Le maçon a été emmuré avec elle. Ailleurs, les squelettes remplissent des fonctions militaires et les zombies vont de la meute à la légion.'],
    table: ['Treat a tomb as a court frozen on the day of burial. Its guards remember their posts, its laborers remember who put them there, and its ruler expects tribute. A descendant arrives with proof that one burial oath has expired.',
      'Traitez le tombeau comme une cour figée le jour des funérailles. Les gardes se souviennent de leurs postes, les ouvriers de ceux qui les ont enfermés, et la souveraine attend son tribut. Un descendant arrive avec la preuve qu’un serment funéraire a pris fin.'],
  },
  {
    id: 'fey-bargainers', title: ['Fey and Bargainers', 'Fées et faiseurs de pactes'], cover: 'redcap-candlemaker',
    members: `banshee chicken-foot-hut grimmling-warband jack-o-lantern kelpie owl-witch redcap-biters redcap-breaker
      redcap-butcher redcap-candlemaker redcap-skinner sprite stag-knight unicorn valdenhax will-o-the-wisps`,
    intro: ['Woodland visitors, uncanny bargains, and the Redcap wax-sealed coven.', 'Visiteurs des bois, marchés étranges et cercle des Bonnets rouges scellé à la cire.'],
    game: ['The Redcap entries share conical caps sealed in wax. Biters work as a troop, while the Candlemaker is a cult leader. The banshee is described as a corrupted fey spirit, and Valdenhax travels with an outsized mortar.',
      'Les Bonnets rouges portent tous des bonnets coniques scellés à la cire. Les Mordeurs agissent en troupe et le Cirier dirige un culte. La banshee est un esprit féerique corrompu, tandis que Valdenhax se déplace avec un mortier démesuré.'],
    lore: ['Rumpelstiltskin makes a bargain whose terms turn on a name. The Baba Yaga tales collected by Ralston offer the mortar and the moving hut as separate motifs for a forest encounter.',
      'Dans Rumpelstiltskin, un marché dépend de la découverte d’un nom. Les contes de Baba Yaga recueillis par Ralston offrent le mortier et la cabane mobile comme deux motifs de rencontre en forêt.'],
    table: ['Give each household or coven a custom guests can learn. A sprite might accept a promise kept before dawn, while a rival Redcap resents whose wax seals every cap. Let a bargain change the balance between them.',
      'Donnez à chaque maisonnée ou cercle une coutume que les invités peuvent apprendre. Un esprit peut accepter une promesse tenue avant l’aube, tandis qu’un Bonnet rouge conteste le droit de sceller tous les bonnets. Un marché peut changer leur équilibre.'],
    sources: [grimm, babaYaga],
  },
  {
    id: 'sea-and-river', title: ['Sea and River Dwellers', 'Habitants des mers et des rivières'], cover: 'lamplight-beguiler',
    members: `ahuizotl atototl cipactli cursed-merfolk deep-dweller electric-eels gargantuan-sea-turtle giant-octopus
      hydra kelpie kraken lamplight-beguiler octopus pirate-captain pirate-raiders pirate-tough plesiosaurus
      sawtoothed-gillbeast shark siren water-mother`,
    intro: ['Reef settlements, river crossings, and the dangers beneath shared waters.', 'Colonies récifales, gués et périls sous des eaux partagées.'],
    game: ['Different stat blocks suggest different encounters. The Lamplight Beguiler lures prey, the kelpie uses an equine shape, and a pirate crew brings boats, ranks, and shoreside interests into the same waters.',
      'Les fiches suggèrent des rencontres différentes. Le Leurre lumineux attire ses proies, le kelpie prend une forme chevaline et les pirates amènent navires, grades et intérêts à terre sur ces mêmes eaux.'],
    lore: ['Homer’s Odyssey places the Sirens and the hazards of Scylla and Charybdis along a voyage. The Florentine Codex records the āhuitzotl in a Nahua account, a distinct tradition that gives the Bestiary creature a useful point of comparison.',
      'L’Odyssée place les Sirènes et les dangers de Scylla et Charybde sur le trajet d’un voyage. Le Codex de Florence consigne l’āhuitzotl dans un récit nahua, une tradition distincte qui permet de comparer cette figure à celle du bestiaire.'],
    table: ['Map who uses the channels at each tide. A merfolk community can guide pilots through a reef for a favor; the pirate captain needs those routes, and a predator has started catching fish near the meeting buoy.',
      'Indiquez qui emprunte chaque chenal selon la marée. Une communauté du peuple des mers peut guider les pilotes entre les récifs en échange d’un service. Le capitaine pirate a besoin de ces routes et un prédateur vient pêcher près de la bouée de rendez-vous.'],
    sources: [odyssey, codex],
  },
  {
    id: 'giants-and-titans', title: ['Giants and Titans', 'Géants et titans'], cover: 'frost-titan',
    members: `cave-ogre cloud-titan fire-titan fire-titan-warlord frost-titan giant-beastmaster giant-brawler giant-recruit
      hill-titan mountain-troll stone-titan storm-titan xero-the-castle-killer`,
    intro: ['Mountain households, titan domains, and neighbors who build at different scales.', 'Maisonnées des montagnes, domaines des titans et voisins qui bâtissent à des échelles différentes.'],
    game: ['Giant recruits, brawlers, and beastmasters suggest distinct social or military roles. Several titans are named for their element or terrain, and the Fire Titan Warlord adds a command role.',
      'Les recrues, lutteurs et maîtres des bêtes géants suggèrent des fonctions sociales ou militaires distinctes. Plusieurs titans portent le nom de leur élément ou de leur terrain, et le seigneur de guerre titan de feu exerce un commandement.'],
    lore: ['The Younger Edda places giants in households and realms. Its frost giants offer a precedent for giving large beings places, lineages, and political ties.',
      'L’Edda de Snorri situe des géants dans des maisonnées et des royaumes. Les géants du givre offrent un exemple de grands êtres inscrits dans des lieux, des lignées et des liens politiques.'],
    table: ['A mountain pass is a shared winter road. Giant herders maintain the route, a titan claims the bridge below it, and lowland carriers owe a seasonal toll. Decide which household makes the rules and which one needs them changed.',
      'Un col sert de route hivernale commune. Des bergers géants l’entretiennent, un titan revendique le pont en aval et les transporteurs de la plaine doivent un péage saisonnier. Décidez quelle maisonnée fixe les règles et laquelle veut les changer.'],
    sources: [edda],
  },
  {
    id: 'living-groves', title: ['Living Groves', 'Bosquets vivants'], cover: 'young-dryad',
    members: `centaur-warden deeproot-defender dryad fungispunj-sporeling fungispunj-sporophore minor-treant oak-treant
      stag-knight sylvan-soldier tangle-bramble tangle-bramble-swarm treant-sapling unicorn young-dryad`,
    intro: ['Dryads, treants, and allies bound to the health of a place.', 'Dryades, tréants et alliés liés à la santé d’un lieu.'],
    game: ['A Young Dryad appears as a leader, while a Treant Sapling and an Oak Treant suggest different ages. The bestiary also offers Sylvan Soldiers and living brambles for a grove with several kinds of defenders.',
      'Une jeune dryade apparaît comme cheffe, tandis qu’un jeune tréant et un tréant chêne suggèrent différents âges. Le bestiaire propose aussi des soldats sylvains et des ronces vivantes pour défendre un bosquet de plusieurs façons.'],
    lore: ['In Ovid’s Metamorphoses, the dryads gather around a sacred oak and appeal to Ceres when it is felled. The grove is a meeting place with obligations as well as a habitat.',
      'Dans les Métamorphoses d’Ovide, les dryades se rassemblent autour d’un chêne sacré et font appel à Cérès lorsqu’il est abattu. Le bosquet est un lieu de rassemblement et d’obligations autant qu’un habitat.'],
    table: ['Let the grove mark time through germination, floods, and the return of pollinators. A dryad speaks for the old trees, saplings need space to take root, and a neighboring village depends on the same spring.',
      'Faites vivre le bosquet au rythme des germinations, des crues et du retour des pollinisateurs. Une dryade parle pour les vieux arbres, les jeunes tréants cherchent où s’enraciner et le village voisin dépend de la même source.'],
    sources: [dryads],
  },
  {
    id: 'vampire-houses', title: ['Vampire Houses', 'Maisons vampiriques'], cover: 'head-vampire',
    members: `dire-bat head-vampire mortal-hunter night-children vampire vampire-bat-swarm vampire-lord viscera-sucker`,
    intro: ['Nighttime households, their dependents, and the settlements living beside them.', 'Maisonnées nocturnes, dépendants et bourgs qui vivent à leurs côtés.'],
    game: ['The listings offer vampires, senior vampires, and vampire bat swarms. The viscera-sucker is described separately as a vampiric demon, an example of a creature with an affinity for this family and another origin.',
      'Le bestiaire propose des vampires, des vampires de haut rang et des essaims de chauves-souris vampires. Le suceur de viscères est décrit comme un démon vampirique, exemple d’une créature apparentée à cette famille par ses habitudes et issue d’une autre origine.'],
    lore: ['Bram Stoker’s Dracula connects a count, his castle, and the people and animals drawn into his influence. That Gothic household is one model for a vampire court.',
      'Le Dracula de Bram Stoker relie un comte, son château et les gens et animaux qu’il attire dans son influence. Cette maisonnée gothique offre un modèle de cour vampirique.'],
    table: ['Give each house a way to feed and an internal dispute over the cost. One heir keeps a compact with a village; another pressures its physician to break it. Bats and trusted attendants can carry news between rival households.',
      'Donnez à chaque maison une façon de se nourrir et un désaccord sur le prix à payer. Un héritier respecte un pacte avec un village, un autre pousse son médecin à le rompre. Chauves-souris et familiers font circuler les nouvelles entre maisons rivales.'],
    sources: [dracula],
  },
  {
    id: 'ghosts-and-hauntings', title: ['Ghosts and Hauntings', 'Fantômes et lieux hantés'], cover: 'spectral-captain',
    members: `banshee dullahan fellmounted-shadow-king ghastly-legion harbinger-of-death masque-muerte phantom poltergeist
      severed-shadow spectral-archer spectral-captain spectral-guardian urco whisper-wraith will-o-the-wisps`,
    intro: ['Spirits tied to an oath, a loss, a road, or an unfinished watch.', 'Esprits liés à un serment, une perte, une route ou une veille inachevée.'],
    game: ['Spectral archers, captains, and guardians give a haunting recognizable posts. Other spirits have individual concerns, such as a forgotten ruler cursed to patrol the skies or a masked wrestler’s raging soul.',
      'Archers, capitaines et gardiens spectraux donnent à une hantise des postes reconnaissables. D’autres esprits ont leurs propres préoccupations, comme un souverain oublié condamné à patrouiller dans le ciel ou l’âme enragée d’un lutteur masqué.'],
    lore: ['Croker’s Irish collection includes stories of the Dullahan. Its headless figures offer a tradition to explore alongside the game’s mounted specter.',
      'Le recueil irlandais de Croker comprend des récits de Dullahan. Ses figures sans tête offrent une tradition à découvrir en parallèle du spectre monté du jeu.'],
    table: ['Decide whom a ghost remembers, where it returns, and what it left undone. A spectral captain knows their watch is over and is waiting for someone to relieve the last guardian.',
      'Décidez de qui le fantôme se souvient, où il revient et quelle tâche lui reste à accomplir. Un capitaine spectral sait que sa garde est terminée et attend que quelqu’un relève le dernier guetteur.'],
    sources: [dullahan],
  },
  {
    id: 'constructs-and-makers', title: ['Constructs and Their Makers', 'Artifices et créateurs'], cover: 'vault-guardian-sentinel',
    members: `battle-box chicken-foot-hut construct failed-experiment gargantuan-war-machine gargoyle mechanorb
      perfected-zombie ravenous-mockery scarecrow spellbound-armor stonewraith temporal-enforcer
      vault-guardian-gaoler vault-guardian-sentinel vault-guardian-turret waxwork-creation`,
    intro: ['Made beings, the work they were given, and the lives they build afterward.', 'Êtres fabriqués, tâches qu’on leur a confiées et vies qu’ils se construisent ensuite.'],
    game: ['The Vault Guardians have distinct duties and shapes. A Gargoyle is an animated statue, while the Temporal Enforcer was built by the Time Keepers. Their entries offer several traditions of making and animating beings.',
      'Les gardiens du caveau ont des formes et des fonctions différentes. La gargouille est une statue animée, tandis que le justicier temporel a été construit par les Gardiens du Temps. Leurs fiches offrent plusieurs traditions de fabrication et d’animation.'],
    lore: ['Mary Shelley’s Frankenstein lets the created being speak about loneliness and kinship. That question of belonging works as a fantasy theme for beings with any kind of maker.',
      'Le Frankenstein de Mary Shelley laisse la créature parler de solitude et de parenté. Cette question de l’appartenance fonctionne aussi en fantasy pour des êtres issus de créateurs très différents.'],
    table: ['The maker is gone, but the workshop still shares tools and replacements. A sentinel interprets the original orders, a gaoler wants to open the doors, and the turret has learned to recognize the town’s children.',
      'Le créateur a disparu, mais l’atelier partage encore les outils et les pièces de rechange. Une sentinelle interprète les ordres d’origine, un geôlier veut ouvrir les portes et la tourelle a appris à reconnaître les enfants du bourg.'],
    sources: [frankenstein],
  },
  {
    id: 'wild-packs', title: ['Wild Packs and Herds', 'Meutes et troupeaux sauvages'], cover: 'dire-wolf',
    members: `adult-flickerfly bear bugboar crimson-lepus dire-bat dire-pangolati dire-wolf elephant elk falcon fowlbear
      gargantuan-sea-turtle giant-eagle giant-mosquitoes giant-rat giant-scorpion glass-snake griffin juvenile-flickerfly
      landshark landshark-behemoth panther roc rust-eater shark swarm-of-rats triceratops tyrannosaurus viper`,
    intro: ['Hunting ranges, migrations, and the places where very different beasts meet.', 'Territoires de chasse, migrations et lieux où se croisent des bêtes très différentes.'],
    game: ['The bestiary includes familiar animals, giant versions, and fantastical predators. Juvenile and adult flickerflies and the landshark and its behemoth relative let a reader compare related forms.',
      'Le bestiaire rassemble animaux familiers, variantes géantes et prédateurs fantastiques. Les lucioles vacillantes jeunes et adultes, le requin terrestre et son parent colossal permettent de comparer des formes apparentées.'],
    table: ['Track food, shelter, and the season before deciding how beasts react. A herd crosses the quarry each spring, predators follow, and a pair of giant eagles defends a nest overlooking the trail. Show tracks before showing teeth.',
      'Repérez la nourriture, les abris et la saison avant de décider comment réagissent les bêtes. Chaque printemps, un troupeau traverse la carrière, les prédateurs suivent et un couple d’aigles géants défend un nid au-dessus du sentier. Montrez les traces avant les crocs.'],
  },
  {
    id: 'colonies-and-broods', title: ['Colonies, Broods, and Oozes', 'Colonies, couvées et vases'], cover: 'darkweave-queen',
    members: `acid-burrower cephilith-hatchling darkweave-crawler darkweave-queen darkweave-spinner darkweave-swarmlings
      entombed-skin-beetles fungispunj-sporeling fungispunj-sporophore giant-mosquitoes giant-scorpion green-ooze
      harbinger-of-pestilence hive-walker huge-green-ooze red-ooze rust-eater tiny-green-ooze tiny-red-ooze`,
    intro: ['Nest workers, spore-bearing kin, and creatures that spread through a shared habitat.', 'Ouvriers du nid, parents porteurs de spores et créatures qui se répandent dans un habitat partagé.'],
    game: ['The Darkweave entries include a queen, spinners, crawlers, and swarmlings. The Fungispunj appear as sporelings and larger sporophores. Green and red oozes also have size variants.',
      'Les Tisse-ombre comprennent une reine, des tisseuses, des rampantes et des essaims. Les Fungispunj apparaissent sous forme de petits sporifères et de sporophores plus grands. Les vases vertes et rouges existent aussi en plusieurs tailles.'],
    table: ['Make the nest do jobs the reader can recognize. Spinners maintain routes, the young stay near warmth, and scavengers move into rooms the colony abandons. Nearby miners may welcome the oozes that clear waste until the ooze reaches their stores.',
      'Confiez au nid des tâches reconnaissables. Les tisseuses entretiennent les passages, les jeunes restent au chaud et les charognards occupent les salles abandonnées. Les mineurs apprécient les vases qui évacuent les déchets jusqu’au jour où elles atteignent les réserves.'],
  },
  {
    id: 'elemental-spirits', title: ['Elemental Spirits', 'Esprits élémentaires'], cover: 'greater-earth-elemental',
    members: `cloud-titan elemental-spark fire-titan frost-titan greater-earth-elemental greater-water-elemental
      minor-chaos-elemental minor-fire-elemental phoenix stone-titan stonewraith storm-titan young-fire-dragon young-ice-dragon`,
    intro: ['Sparks, greater elementals, and neighbors shaped by storms, stone, or heat.', 'Étincelles, grands élémentaires et voisins façonnés par l’orage, la pierre ou la chaleur.'],
    game: ['The listings name fire and chaos elementals, greater earth and water elementals, and an Elemental Spark. The phoenix offers another relationship with fire, and titans and dragons share some of the same environments.',
      'Le bestiaire nomme des élémentaires de feu et du chaos, de grands élémentaires de terre et d’eau, et une étincelle élémentaire. Le phénix entretient un autre rapport au feu, tandis que titans et dragons partagent certains milieux.'],
    table: ['Build a community around a recurring event. A flood gathers water spirits under a bridge each year, a quarry exposes new earth spirits, and the people of a furnace town ask fire visitors to announce themselves before coming inside.',
      'Construisez une communauté autour d’un événement récurrent. Une crue réunit des esprits de l’eau sous un pont chaque année, une carrière dévoile de nouveaux esprits de la terre et un bourg de forges demande aux visiteurs de feu de s’annoncer avant d’entrer.'],
  },
  {
    id: 'outer-realms', title: ['Beyond the Mortal Realm', 'Au-delà du Royaume des Mortels'], cover: 'cephilith-priest',
    members: `cephilith-abomination cephilith-hatchling cephilith-novitiate cephilith-priest cephilith-titan failed-experiment
      gobstalker outer-realms-abomination outer-realms-corrupter outer-realms-thrall pain-priest soul-shattered-mage
      temporal-enforcer yufo`,
    intro: ['Cephilith priests and converts, otherworldly orders, and travelers across realities.', 'Prêtres et convertis céphilithes, ordres d’ailleurs et voyageurs entre les réalités.'],
    game: ['Cephilith entries range from hatchlings to priests, a mortal novitiate, and a titan. The Outer Realms entries describe other beings, and the Temporal Enforcer comes from a dimension outside time.',
      'Les Céphilithes vont des nouveau-nés aux prêtres, en passant par un novice mortel et un titan. Les fiches des Royaumes Extérieurs décrivent d’autres êtres et le justicier temporel vient d’une dimension hors du temps.'],
    table: ['Give a visiting order something it needs locally. A novitiate translates invitations, a priest demands access to a site, and other travelers fear the consequences of opening it. Membership can begin with a bargain and end with a disagreement about what was promised.',
      'Donnez à un ordre de passage un besoin auquel la région peut répondre. Un novice traduit les invitations, un prêtre réclame l’accès à un site et d’autres voyageurs craignent son ouverture. On peut entrer dans l’ordre par un marché et le quitter à la suite d’un désaccord sur la promesse.'],
  },
  {
    id: 'infernal-pacts', title: ['Infernal Courts and Pacts', 'Cours infernales et pactes'], cover: 'demon-lord-berzug',
    members: `cult-adept cult-fang cult-initiate demon-lord-berzug demon-of-avarice demon-of-despair demon-of-hubris
      demon-of-jealousy demon-of-wrath demonic-hound-pack fallen-shock-troop fallen-sorcerer fallen-warlord-realm-breaker
      fallen-warlord-undefeated-champion minor-demon night-children pain-priest secret-keeper shapeshifting-fiend
      shapeshifting-fiend-revealed viscera-sucker`,
    intro: ['Patrons, followers, and the bargains that keep their circles together.', 'Protecteurs, adeptes et marchés qui font tenir leurs cercles.'],
    game: ['Berzug rules a circle in the Circles Below, and several demons embody particular drives. The Fallen Sorcerer is bound by bargains made in life, while the Secret Keeper has a channel to the Fallen Gods.',
      'Berzug gouverne un cercle des Cercles Inférieurs et plusieurs démons incarnent des pulsions particulières. Le sorcier déchu reste lié par ses marchés d’autrefois, tandis que le gardien des secrets communique avec les Dieux Déchus.'],
    table: ['Build a court out of obligations. An initiate recruits, an adept interprets the terms, and two patrons compete for the same debt. A follower can want out and still care about the people who took them in.',
      'Organisez la cour autour d’obligations. Un initié recrute, un adepte interprète les clauses et deux protecteurs se disputent la même dette. Un disciple peut vouloir partir tout en tenant aux personnes qui l’ont accueilli.'],
  },
  {
    id: 'heavenly-hosts', title: ['Heavenly Hosts and Omens', 'Armées célestes et présages'], cover: 'high-seraph',
    members: `hallowed-archer hallowed-choir hallowed-soldier harbinger-of-death harbinger-of-famine harbinger-of-pestilence
      harbinger-of-war high-seraph oracle-of-doom supreme-demiurge-adonix`,
    intro: ['Sanctified hosts, divine messengers, and figures who announce calamity.', 'Armées consacrées, messagers divins et figures qui annoncent le malheur.'],
    game: ['The Hallowed Choir and soldiers form a recognizable heavenly host. Adonix comes from the Hallows Above. The Harbingers have distinct identities around death, famine, pestilence, and war.',
      'Le chœur et les soldats consacrés forment une armée céleste reconnaissable. Adonix vient des Hauteurs Sacrées. Les Hérauts ont des identités distinctes liées à la mort, à la famine, à la peste et à la guerre.'],
    table: ['Choose how a host recognizes a legitimate order. A choir can announce a proclamation, a soldier can carry it out, and an oracle can warn the town about its consequences. Let the host disagree about how much help a warning entitles it to give.',
      'Décidez comment une armée céleste reconnaît un ordre légitime. Un chœur peut le proclamer, un soldat l’exécuter et un oracle avertir la ville de ses conséquences. L’armée peut se diviser sur l’aide qu’un avertissement l’autorise à apporter.'],
  },
  {
    id: 'outlaw-companies', title: ['Outlaw and Free Companies', 'Bandes hors-la-loi et compagnies libres'], cover: 'jagged-knife-lieutenant',
    members: `apprentice-assassin assassin-poisoner berserker-alpha berserker-initiate common-ruffian jagged-knife-bandit
      jagged-knife-hexer jagged-knife-kneebreaker jagged-knife-lackey jagged-knife-lieutenant jagged-knife-shadow
      jagged-knife-sniper masked-thief master-assassin pirate-captain pirate-raiders pirate-tough sellsword spellblade spy`,
    intro: ['The Jagged Knife, pirate crews, and people who live by contracts and shares.', 'Les Couteaux Dentelés, les équipages pirates et les gens qui vivent de contrats et de parts de butin.'],
    game: ['The Jagged Knife stat blocks name a lieutenant, a hexer, a sniper, and other specialists. Pirate captains, toughs, and raiders give a second example of a crew with its own roles.',
      'Les fiches des Couteaux Dentelés nomment un lieutenant, un jeteur de sorts, un tireur d’élite et d’autres spécialistes. Capitaines, brutes et pillards pirates offrent un deuxième exemple d’équipage aux fonctions distinctes.'],
    lore: ['A General History of the Pyrates records articles attributed to Bartholomew Roberts’s crew, including rules on a member’s vote and the division of prizes. Those articles offer a model for a fictional crew’s internal rules.',
      'A General History of the Pyrates rapporte les articles attribués à l’équipage de Bartholomew Roberts, dont des règles de vote et de partage des prises. Ces articles donnent un modèle pour organiser un équipage fictif.'],
    table: ['Write one rule for shares, one for sheltering wounded members, and one for leaving. A lieutenant who cannot pay the company has a different problem from a captain whose crew votes against the next raid.',
      'Fixez une règle pour le partage, une pour l’accueil des blessés et une pour le départ. Un lieutenant incapable de payer sa compagnie a un autre problème qu’un capitaine dont l’équipage vote contre la prochaine expédition.'],
    sources: [pyrates],
  },
  {
    id: 'courts-and-garrisons', title: ['Courts and Garrisons', 'Cours et garnisons'], cover: 'knight-of-the-realm',
    members: `archer-guard archer-squadron bladed-guard conscript courtesan courtier elite-soldier harrier head-guard
      knight-of-the-realm merchant merchant-baron monarch petty-noble royal-advisor sellsword spy war-wizard weaponmaster`,
    intro: ['Cities and strongholds seen through the people who govern, trade, and stand watch.', 'Villes et places fortes vues par les gens qui gouvernent, commercent et montent la garde.'],
    game: ['The bestiary includes courtiers, merchants, monarchs, and advisors alongside guards, conscripts, and knights. Their stat blocks give roles for social encounters as well as combat.',
      'Le bestiaire comprend courtisans, marchands, monarques et conseillers aux côtés de gardes, conscrits et chevaliers. Leurs fiches offrent des rôles pour les rencontres sociales autant que pour les combats.'],
    table: ['Give the garrison a reason people rely on it and a reason some resent it. A merchant gets tolls reduced, a conscript worries about winter supplies, and a courtier wants the next appointment. Trace who pays, who gives orders, and who can overrule them.',
      'Donnez à la garnison une raison d’être appréciée et une raison d’être contestée. Un marchand fait baisser les péages, un conscrit s’inquiète des vivres pour l’hiver et un courtisan convoite la prochaine nomination. Repérez qui paie, qui commande et qui peut passer outre.'],
  },
  {
    id: 'arcane-orders', title: ['Arcane Orders', 'Ordres arcaniques'], cover: 'archmage',
    members: `arch-necromancer archmage cephilith-novitiate cult-adept entombed-necropriest failed-experiment fallen-sorcerer
      jagged-knife-hexer owl-witch royal-advisor secret-keeper soul-shattered-mage spellblade valdenhax war-wizard`,
    intro: ['Apprenticeships, hidden knowledge, and the patrons who ask for magic.', 'Apprentissages, savoirs cachés et protecteurs qui sollicitent la magie.'],
    game: ['An Archmage, a War Wizard, and a Spellblade offer different ways to make a living with magic. The Entombed Necropriest serves a patron and the Jagged Knife Hexer belongs to a named crew.',
      'Un archimage, un mage de guerre et une lame enchantée offrent différentes façons de vivre de la magie. Le nécroprêtre enseveli sert une protectrice, et le jeteur de sorts des Couteaux Dentelés appartient à une bande nommée.'],
    table: ['Choose what an order teaches openly and what apprentices exchange in private. A patron pays for warding the town while the order debates whether its best student can keep a discovery. Put one practiced spell, an institution, and a debt in every relationship.',
      'Décidez ce qu’un ordre enseigne ouvertement et ce que ses apprentis échangent en privé. Un protecteur paie pour les défenses de la ville pendant que l’ordre débat du droit de son meilleur élève à garder une découverte. Associez à chaque relation un sort pratiqué, une institution et une dette.'],
  },
  {
    id: 'guahalan', title: ['Guahalan Shifters and Spirits', 'Métamorphes et esprits guahalans'], cover: 'guahalan-fang-lord',
    members: `guahalan-alebrujo guahalan-fang-lord guahalan-shifter guahalan-spirit-beast guahalan-spirit-singer`,
    intro: ['Masked warriors, spirit singers, and the animal forms that bring them together.', 'Guerriers masqués, chanteurs d’esprits et formes animales qui les rapprochent.'],
    game: ['The Fang Lord leads warriors, the Shifter is a masked warrior, and the Spirit Singer is a summoner. The spirit beast takes an animal form, and the alebrujo is a colorful composite of several animals.',
      'Le seigneur des crocs mène les guerriers, le métamorphe porte un masque et le chanteur d’esprits invoque. La bête spirituelle prend forme animale et l’alebrujo mêle plusieurs animaux aux couleurs vives.'],
    table: ['Decide what a mask communicates and who teaches someone to wear it. A spirit singer tends relationships, a Fang Lord needs allies, and an alebrujo can embody a local story that different families tell differently.',
      'Décidez ce qu’un masque communique et qui apprend à le porter. Un chanteur d’esprits entretient les liens, un seigneur des crocs cherche des alliés et un alebrujo incarne une histoire locale que chaque famille raconte à sa façon.'],
  },
  {
    id: 'legendary-beasts', title: ['Legendary Beasts and Curses', 'Bêtes légendaires et malédictions'], cover: 'chimera',
    members: `ahuizotl basilisk chimera cipactli cryptimoth doppelhound flock-of-feather-fiends gargoyle glass-snake gorgon
      griffin harpy hydra jack-o-lantern lamia manticore minotaur-wrecker phoenix rabble-mawb rugaru sandwyrm
      scarecrow shapeshifting-fiend shapeshifting-fiend-revealed unicorn urco water-mother wyvern`,
    intro: ['Chimeras, cursed hunters, and creatures remembered through the stories people tell.', 'Chimères, chasseurs maudits et créatures que les récits gardent en mémoire.'],
    game: ['A Chimera is an obvious composite, a Rugaru hunts under a curse, and the Cryptimoth is described as an omen. Some of these creatures also fit a habitat or another lineage in the Bestiary.',
      'La chimère est un être composite, le rugaru chasse sous le coup d’une malédiction et le cryptimoth est décrit comme un présage. Certaines de ces créatures relèvent aussi d’un habitat ou d’une autre lignée du bestiaire.'],
    lore: ['Hesiod’s Theogony places the Hydra and Chimera in a lineage of monsters. That tradition suggests a way to ask what a creature inherits and which relatives it might recognize.',
      'La Théogonie d’Hésiode place l’hydre et la chimère dans une lignée de monstres. Cette tradition invite à se demander ce dont une créature hérite et quels parents elle pourrait reconnaître.'],
    table: ['Give each creature a small circle of relationships. A gorgon has a boundary neighbors agree to respect, a cursed hunter has someone who remembers their former life, and a creature seen as an omen has a witness who disagrees with the popular story.',
      'Donnez à chaque créature un petit cercle de relations. Le voisinage convient de respecter le territoire d’une gorgone, quelqu’un se souvient de la vie passée d’un chasseur maudit et un témoin conteste l’histoire populaire autour d’une créature de présage.'],
    sources: [hesiod],
  },
];
