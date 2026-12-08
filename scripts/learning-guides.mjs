import { mkdir } from 'node:fs/promises';
import { classNotes, subclassNotes } from '../content/guide/characters.mjs';
import { domainNotes } from '../content/guide/domains.mjs';
import { lessons } from '../content/guide/lessons.mjs';
import { publisherLinks, publisherSrd } from '../content/guide/sources.mjs';
import { browseUrl, locales } from '../src/lib/catalogue.js';
import { cardTypeLabel, sourceEditionLabel, traitLabel } from '../src/lib/entry-labels.js';
import { domainGuideTopic, guideForRecord, guideLabel, guideUrl } from '../src/lib/guide.js';
import { forLocale, writeJson } from './content-utils.mjs';
import { chapterEdition, citation, guideBody, recordSources } from './guide-rules.mjs';

const classGroups = [
  ['front-line', ['Hold the front line', 'Tenir la première ligne'], ['brawler', 'guardian', 'warrior']],
  ['scouting', ['Scout and outmaneuver', 'Explorer et manœuvrer'], ['assassin', 'ranger', 'rogue']],
  ['support', ['Support the party', 'Soutenir le groupe'], ['bard', 'druid', 'seraph', 'witch']],
  ['spellcraft', ['Make magic your toolkit', 'Faire de la magie son outil principal'], ['sorcerer', 'warlock', 'wizard']],
];

const domainGroups = [
  ['weapon-play', ['Weapons and positioning', 'Armes et placement'], ['blade', 'bone']],
  ['influence', ['Influence and infiltration', 'Influence et infiltration'], ['dread', 'grace', 'midnight']],
  ['shaping', ['Shape the scene', 'Transformer la scène'], ['arcana', 'codex', 'sage']],
  ['protection', ['Protect and recover', 'Protéger et récupérer'], ['splendor', 'valor']],
];

const byTitle = (locale) => (a, b) => a.title.localeCompare(b.title, locale);
const domainKey = (record) => record.meta.domain ?? record.id.slice('domain--'.length);

function buildLocale(entries, locale) {
  const t = forLocale(locale);
  const records = Object.values(entries);
  const classes = records.filter((record) => record.kind === 'class');
  const subclasses = records.filter((record) => record.kind === 'subclass');
  const domains = records.filter((record) => record.kind === 'domain');
  const cards = records.filter((record) => record.kind === 'domain-card');
  const pages = new Map();

  function record(id) {
    const entry = entries[id];
    if (!entry) throw new Error(`Unknown guide reference ${id}`);
    return entry;
  }

  function official(key) {
    if (key.startsWith('srd-') && key !== 'srd-pdf') {
      const page = key.slice(4);
      return { title: `SRD 2.0 · p. ${page}`, href: `${publisherSrd}#page=${page}` };
    }
    const { title, description, href } = publisherLinks[key];
    return { title: t(title), description: description ? t(description) : undefined, href };
  }

  function catalogueLink(entry, title = entry.title) {
    return { title, href: browseUrl(locale, entry.category, { entry: entry.id }) };
  }

  function recordGuide(entry, description) {
    const { topic, anchor } = guideForRecord(entry);
    return {
      title: entry.title, description, href: guideUrl(locale, topic, anchor),
      art: entry.art,
    };
  }

  function classOptions(id) {
    return subclasses.filter((item) => guideForRecord(item).topic === id).sort(byTitle(locale));
  }

  function classPage(entry) {
    const notes = classNotes[entry.id];
    const options = classOptions(entry.id);
    const classDomains = entry.meta.domains.map((name) => record(domainGuideTopic(name)));
    const facts = [
      { label: t(['Starting Evasion', 'Esquive initiale']), value: entry.meta.startingEvasion },
      { label: t(['Starting HP', 'Points de Blessure initiaux']), value: entry.meta.startingHp },
      { label: t(['Domains', 'Domaines']), value: classDomains.map(({ title }) => title).join(' · ') },
    ];
    const characterPrompts = entry.related.filter(({ id }) => /(?:-background-questions|-connections)$/u.test(id));

    return {
      id: entry.id, type: 'class', title: entry.title, edition: sourceEditionLabel(chapterEdition(entry), locale), art: entry.art, facts,
      intro: t(notes.intro),
      sections: [
        { id: 'choose-a-subclass', title: t(['Choose a subclass', 'Choisir une sous-classe']),
          lead: t(['Choose one Foundation at character creation. Specialization and Mastery become available through subclass advancement.', 'Choisissez une Fondation à la création. La Spécialisation et la Maîtrise deviennent accessibles en améliorant votre sous-classe.']),
          links: options.map((item) => recordGuide(item, t(subclassNotes[item.id]))),
        },
        { id: 'at-the-table', title: t(['How to play this class', 'Comment jouer cette classe']),
          paragraphs: notes.atTable.map(t), links: (notes.records ?? []).map((id) => catalogueLink(record(id))),
        },
        { id: 'class-features', title: t(['Class and Hope features', 'Aptitudes de classe et d’Espoir']),
          body: guideBody(entry, true),
        },
        ...options.map((item) => ({
          id: item.id, title: item.title, art: item.art, lead: t(subclassNotes[item.id]),
          facts: item.meta.spellcastTrait ? [{ label: t(['Spellcast trait', 'Trait d’incantation']),
            value: traitLabel(item.meta.spellcastTrait, locale) }] : undefined,
          body: guideBody(item, true), sources: recordSources(item, locale),
          links: [catalogueLink(item, t(['Subclass catalogue entry', 'Fiche de la sous-classe']))],
        })),
        { id: 'class-domains', title: t(['Choose your starting cards', 'Choisir ses cartes de départ']),
          lead: t(['Choose two level 1 cards from either of these domains. Open a domain to compare its starting cards and see the choices available at each level.', 'Choisissez deux cartes de niveau 1 parmi ces domaines. Ouvrez un domaine pour comparer ses cartes de départ et voir les choix de chaque niveau.']),
          links: classDomains.map((item) => recordGuide(item, t(domainNotes[domainKey(item)].intro))),
        },
        ...(characterPrompts.length ? [{ id: 'background', title: t(['Build a background and connections', 'Construire son passé et ses liens']),
          lead: t(['Use these prompts to explain why your character adventures and how they already know the party.', 'Servez-vous de ces questions pour expliquer pourquoi votre personnage part à l’aventure et comment il connaît le groupe.']), links: characterPrompts,
        }] : []),
      ],
      sources: [...recordSources(entry, locale),
        official(chapterEdition(entry) === 'Core' ? 'core-sheets' : 'downloads'),
        catalogueLink(entry, t(['Class catalogue entry', 'Fiche de la classe']))],
      nextTopics: ['character-creation', 'advancement'],
    };
  }

  function domainPage(entry) {
    const key = domainKey(entry);
    const notes = domainNotes[key];
    const practitioners = classes.filter((item) => item.meta.domains.includes(key)).sort(byTitle(locale));
    const deck = cards.filter((item) => item.meta.domain === key).sort(byTitle(locale));
    return {
      id: entry.id, type: 'domain', title: entry.title, edition: sourceEditionLabel(chapterEdition(entry), locale), art: entry.art,
      intro: t(notes.intro),
      facts: [{ label: t(['Cards', 'Cartes']), value: deck.length }, { label: t(['Levels', 'Niveaux']), value: '1–10' }],
      sections: [
        { id: 'start-with-this-domain', title: t(['How to use this domain', 'Comment utiliser ce domaine']),
          paragraphs: [t(notes.start), t(notes.grow)],
          links: [guideLink('domain-cards'), { title: t(['Level 1 cards', 'Cartes de niveau 1']), href: '#level-1' }],
        },
        { id: 'class-pairings', title: t(['Classes with this domain', 'Classes de ce domaine']),
          links: practitioners.map((item) => recordGuide(item, t(classNotes[item.id].intro))),
        },
        ...Array.from({ length: 10 }, (_, offset) => {
          const level = offset + 1;
          return { id: `level-${level}`, title: `${t(['Level', 'Niveau'])} ${level}`, entries: deck.filter((card) => card.meta.level === level).map((card) => ({
            id: card.id, title: card.title, art: card.art, body: guideBody(card), href: catalogueLink(card).href,
            facts: [
              { label: t(['Type', 'Type']), value: cardTypeLabel(card.meta.cardType, locale) },
              { label: t(['Recall', 'Rappel']), value: card.meta.recallCost },
            ],
            sources: recordSources(card, locale),
          })) };
        }),
      ],
      sources: [...recordSources(entry, locale),
        official(key === 'dread' ? 'hope-domain-reader' : 'core-domain-reader'),
        catalogueLink(entry, t(['Domain catalogue entry', 'Fiche du domaine']))],
      nextTopics: ['domains', 'advancement'],
    };
  }

  function guideLink(id) {
    const page = pages.get(id);
    if (!page) throw new Error(`Unknown guide topic ${id}`);
    return { title: page.title, description: page.intro, href: guideUrl(locale, id) };
  }

  for (const lesson of lessons) {
    pages.set(lesson.id, {
      id: lesson.id, type: 'lesson', title: t(lesson.title), intro: t(lesson.intro), sources: lesson.sources.map(official),
      sections: lesson.sections.map((section) => ({
        id: section.id, title: t(section.title), paragraphs: section.paragraphs?.map(t),
        points: section.points?.map(({ title, text }) => ({ title: t(title), text: t(text) })),
        example: section.example ? { title: t(section.example.title), text: t(section.example.text) } : undefined,
        links: (section.records ?? []).map((id) => catalogueLink(record(id))),
        nextTopics: section.topics,
      })),
      nextTopics: lesson.following,
    });
  }

  const classIndex = {
    id: 'classes', type: 'index', title: t(['Class and subclass guides', 'Guides des classes et sous-classes']),
    intro: t(['Start with the role you want to play. Each class chapter brings its starting values, Hope and class features, subclass choices, and domains into one place.', 'Partez du rôle que vous voulez jouer. Chaque chapitre réunit les valeurs de départ, les aptitudes d’Espoir et de classe, les choix de sous-classe et les domaines.']),
    sections: classGroups.map(([id, title, members]) => ({ id, title: t(title), links: members.map((name) => {
      const entry = record(`class--${name}`);
      return recordGuide(entry, t(classNotes[entry.id].intro));
    }) })),
    nextTopics: ['character-creation', 'domains', 'sources'],
  };
  pages.set(classIndex.id, classIndex);

  const domainIndex = {
    id: 'domains', type: 'index', title: t(['Domain guides', 'Guides des domaines']),
    intro: t(['Choose a domain by what you want to do in the story, then see who can learn it and open every card from level 1 through level 10.', 'Choisissez un domaine selon ce que vous voulez faire dans l’histoire, puis voyez qui peut l’apprendre et ouvrez chaque carte du niveau 1 au niveau 10.']),
    sections: domainGroups.map(([id, title, members]) => ({ id, title: t(title), links: members.map((name) => {
      const entry = record(domainGuideTopic(name));
      return recordGuide(entry, t(domainNotes[name].intro));
    }) })),
    nextTopics: ['domain-cards', 'classes', 'sources'],
  };
  pages.set(domainIndex.id, domainIndex);

  for (const entry of classes) pages.set(entry.id, classPage(entry));
  for (const entry of domains) pages.set(entry.id, domainPage(entry));

  const chapterReferences = [
    [4, ['Character creation', 'Création de personnage']], [7, ['Classes and domains', 'Classes et domaines']],
    [32, ['Heritage and transformations', 'Héritage et transformations']], [46, ['Playing a scene and the spotlight', 'Déroulement d’une scène et projecteurs']],
    [47, ['Action rolls and other moves', 'Jets d’action et autres actions']], [50, ['Combat, stress, and damage', 'Combat, Stress et dégâts']],
    [52, ['Conditions and rests', 'États et repos']], [53, ['Advancement and multiclassing', 'Progression et multiclassage']],
    [55, ['Weapons, armor, and items', 'Armes, armures et objets']], [85, ['Running an adventure', 'Mener une aventure']],
    [93, ['Adversaries and environments', 'Adversaires et environnements']], [184, ['Campaign frames and supplemental mechanics', 'Cadres de campagne et mécaniques supplémentaires']],
    [206, ['Full domain card appendix', 'Annexe complète des cartes de domaine']],
  ];
  const sourcesPage = {
    id: 'sources', type: 'sources', title: t(['Official references', 'Références officielles']),
    intro: t(['Find the publisher’s rules, sheets, and the exact source pages for classes, subclasses, and domains.', 'Retrouvez les règles et les fiches de l’éditeur, ainsi que les pages sources des classes, des sous-classes et des domaines.']),
    sections: [
      { id: 'publisher', title: t(['Start with the publisher', 'Commencer par l’éditeur']),
        links: ['getting-started', 'quickstart', 'session-zero', 'srd', 'srd-pdf', 'downloads', 'core-sheets', 'additional-sheets', 'class-packs', 'core-reader', 'hope-reader'].map(official),
      },
      { id: 'rule-chapters', title: t(['Rules by chapter', 'Règles par chapitre']),
        lead: t(['Page numbers point into SRD 2.0. The Core and Hope & Fear readers also link to their full chapters, examples, and setting material.', 'Les numéros de page renvoient au SRD 2.0. Les livres du jeu de base et d’Espoir et Peur donnent aussi accès aux chapitres complets, aux exemples et aux cadres de jeu.']),
        sources: chapterReferences.map(([page, label]) => ({ ...official(`srd-${page}`), title: t(label), tag: `p. ${page}` })),
      },
      { id: 'class-references', title: t(['Class rules and sheets', 'Règles et fiches des classes']),
        sources: [...classes].sort(byTitle(locale)).map((item) => ({ ...citation(item), title: item.title, tag: chapterEdition(item) })),
      },
      { id: 'subclass-references', title: t(['Subclass features and advancements', 'Aptitudes et progression des sous-classes']),
        sources: [...classes].sort(byTitle(locale)).flatMap((parent) => classOptions(parent.id).map((item) => ({ ...citation(item), title: item.title, description: parent.title, tag: `p. ${item.sourcePage}` }))),
      },
      { id: 'domain-references', title: t(['Domains and full card text', 'Domaines et texte complet des cartes']),
        lead: t(['These links open the start of each deck in its source. Each card in the domain chapters also has its own citation.', 'Ces liens ouvrent le début de chaque domaine dans sa source. Chaque carte des chapitres de domaine possède aussi sa propre référence.']),
        sources: [...domains].sort(byTitle(locale)).map((item) => {
          const firstCard = cards.filter((card) => guideForRecord(card).topic === item.id)
            .reduce((first, card) => !first || Number(card.sourcePage) < Number(first.sourcePage) ? card : first, null);
          return { ...citation(firstCard), title: item.title, tag: `p. ${firstCard.sourcePage}` };
        }),
        links: ['core-domain-reader', 'hope-domain-reader'].map(official),
      },
    ],
    sources: [catalogueLink(record('resource--sources'))],
  };
  pages.set(sourcesPage.id, sourcesPage);

  pages.set('home', {
    id: 'home', type: 'home', title: guideLabel(locale),
    intro: t(['Learn a rule through a worked example, choose a character, or jump straight to the cards you need during a session.', 'Apprenez une règle à partir d’un exemple, choisissez un personnage ou retrouvez directement les cartes dont vous avez besoin en pleine séance.']),
    art: { src: '/art/cover.webp', width: 1200, height: 800, alt: '' },
    sections: [
      { id: 'first-session', title: t(['Your first session', 'Votre première séance']), links: ['playing', 'character-creation'].map(guideLink) },
      { id: 'character-guides', title: t(['Choose or learn your character', 'Choisir ou découvrir son personnage']), links: [
        { ...guideLink('classes'), art: record('class--bard').art },
        { ...guideLink('domains'), art: record(domainGuideTopic('grace')).art },
      ] },
      { id: 'at-the-table', title: t(['Keep handy at the table', 'À garder sous la main']), links: ['domain-cards', 'advancement', 'sources'].map(guideLink) },
    ],
  });

  for (const page of pages.values()) {
    if (page.nextTopics) {
      page.following = page.nextTopics.map(guideLink);
      delete page.nextTopics;
    }
    for (const section of page.sections) {
      if (!section.nextTopics) continue;
      section.links = [...section.links, ...section.nextTopics.map(guideLink)];
      delete section.nextTopics;
    }
  }

  return pages;
}

function searchableTitle(page, locale) {
  const label = { class: ['class guide', 'guide de classe'], domain: ['domain guide', 'guide de domaine'] }[page.type];
  if (!label) return page.title;
  return locale === 'en' ? `${page.title} ${label[0]}` : `${label[1]} ${page.title}`;
}

function searchableText(section) {
  return [section.lead, ...(section.paragraphs ?? []), ...(section.steps ?? []), ...(section.points ?? []).flatMap(({ title, text }) => [title, text]), section.example?.text]
    .filter(Boolean).join(' ');
}

export async function writeLearningGuides(generated, details, addSearch) {
  const en = buildLocale(details.en, 'en');
  const fr = buildLocale(details.fr, 'fr');
  const topics = [...en.keys()];
  await Promise.all(locales.map(async (locale) => {
    const directory = `${generated}/guides/${locale}`;
    const pages = locale === 'fr' ? fr : en;
    await mkdir(directory, { recursive: true });
    await Promise.all([...pages].map(([topic, page]) => writeJson(`${directory}/${topic}.json`, page)));
  }));
  await writeJson(`${generated}/guide-index.json`, topics);

  for (const [topic, page] of en) {
    const french = fr.get(topic);
    const row = { topic, category: 'guide', kind: 'guide' };
    const enTitle = searchableTitle(page, 'en');
    const frTitle = searchableTitle(french, 'fr');
    addSearch({ id: `guide--${topic}`, en: enTitle, fr: frTitle, aliases: '', bodyEn: page.intro, bodyFr: french.intro }, row);
    for (const section of page.sections) {
      const level = page.type === 'domain' && section.id.startsWith('level-');
      const subclass = section.id.startsWith('subclass--');
      const topicSection = page.type === 'lesson';
      if (!level && !subclass && !topicSection) continue;
      const translated = french.sections.find(({ id }) => id === section.id);
      const enLabel = level ? `${page.title} ${section.title}` : subclass ? `${section.title} subclass guide` : section.title;
      const frLabel = level ? `${french.title} ${translated.title}` : subclass ? `Guide de sous-classe ${translated.title}` : translated.title;
      addSearch({ id: `guide--${topic}#${section.id}`, en: enLabel, fr: frLabel, aliases: '',
        bodyEn: searchableText(section), bodyFr: searchableText(translated) },
      { ...row, anchor: section.id, parentEn: enTitle, parentFr: frTitle });
    }
  }
  return topics.length;
}
