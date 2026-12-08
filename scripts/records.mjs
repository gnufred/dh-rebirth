import { readFile } from 'node:fs/promises';
import { publisherSrd } from '../content/guide/sources.mjs';

export async function readSrd() {
  const records = JSON.parse(await readFile('content/srd.json', 'utf8'));
  for (const { id, kind, sourceLabel, sourcePage, sourceUrl } of records) {
    const campaignSection = sourcePage > 184 && sourcePage < 206;
    if (campaignSection || kind === 'campaign-rule' || sourceLabel !== 'Daggerheart SRD 2.0'
        || !Number.isInteger(sourcePage) || sourcePage < 1 || sourcePage > 224
        || sourceUrl !== publisherSrd + '#page=' + sourcePage) {
      throw new Error('Invalid public SRD source for ' + id);
    }
  }
  return records;
}
