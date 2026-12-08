import { categories, normalizeText } from '../src/lib/catalogue.js';
import { buildIndex } from '../src/lib/search.js';

const broadHeadings = /^(features|related entries|description|class features|references?)$/iu;

export function createCatalogueIndex() {
  const searchDocs = [];
  const searchRows = [];
  function addSearch(doc, row) {
    searchDocs.push(doc);
    const names = [doc.en, doc.fr, ...doc.aliases.split(' · ')];
    const keys = [...new Set(names.map(normalizeText).filter(Boolean))];
    searchRows.push({ id: doc.id, ...row, en: doc.en, fr: doc.fr, keys });
  }
  for (const category of categories) {
    addSearch({ id: `category--${category.id}`, en: category.en[0], fr: category.fr[0], aliases: '', bodyEn: '', bodyFr: '' },
      { category: category.id, entry: '', kind: 'category' });
  }

  function addEntry(record, title, aliases, rendered) {
    addSearch({ id: record.id, en: title.en, fr: title.fr, aliases: aliases.join(' · '), bodyEn: rendered.en.text, bodyFr: rendered.fr.text },
      { category: record.category, entry: record.id, kind: record.kind, parentEn: '', parentFr: '' });
    for (const [index, section] of rendered.en.sections.entries()) {
      if (broadHeadings.test(section.label)) continue;
      const counterpart = rendered.fr.sections.find(({ anchor }) => anchor === section.anchor) ?? rendered.fr.sections[index];
      addSearch({ id: `${record.id}#${section.anchor}`, en: section.en, fr: counterpart?.label ?? section.en, aliases: '', bodyEn: '', bodyFr: '' },
        { category: record.category, entry: record.id, anchor: section.anchor, kind: record.kind, parentEn: title.en, parentFr: title.fr });
    }
  }

  function index() {
    return { metadata: searchRows.map(({ id, keys }) => ({ id, keys })), index: buildIndex(searchDocs) };
  }

  return { addSearch, addEntry, index, searchRows };
}
