#!/usr/bin/env python3
"""Build the working French dictionary locally with Argos/CTranslate2."""

import argparse
import json
import re
from pathlib import Path

import ctranslate2
import sentencepiece as spm


WORK = Path('.cache/translation')
DICTIONARY = Path('content/fr.json')
MECHANIC = re.compile(r'(?<!\w)(?:[+−-]?\s*\d+[dD]\d+(?:\s*[+−-]\s*\d+)?|[+−-]?\d+(?:[.,]\d+)?(?:%|/\d+)?)(?!\w)')
SENTENCE = re.compile(r'(?<=[.!?])\s+(?=[A-ZÀ-Ü“«(])')
TERMS = (
    ('Hit Points?', r'points? (?:de vie|de frappe|touchés?)', 'Points de Blessure'),
    ('Reaction Rolls?', r'(?:rouleaux? (?:de|d[’\']) ?réaction|lancers? de réaction|jets? de réaction)', 'Jet de réaction'),
    ('Action Rolls?', r'(?:rouleaux? (?:de|d[’\']) ?action|lancers? d[’\']action|jets? d[’\']action)', 'Jet d’action'),
    ('Spellcast Rolls?', r'(?:jets?|rouleaux?|lancers?) de (?:sorts?|sortilèges?|lancement de sorts?|sorts? magiques?)', 'Jet d’Incantation'),
    ('Short Rest', r'repos (?:court|bref|de courte durée)', 'Court repos'),
    ('Long Rest', r'repos (?:long|prolongé|de longue durée)', 'Long repos'),
    ('Armor Slots?', r'(?:cases?|fentes?|créneaux?|emplacements?) (?:d[’\']|de l[’\'])armure', 'Emplacement d’armure'),
    ('Damage Thresholds?', r'seuils? (?:de dommages|de dégâts)', 'Seuils de dégâts'),
    ('Difficulty', r'difficulté', 'Difficulté'),
    ('Advantage', r'avantage', 'Avantage'),
    ('Disadvantage', r'désavantage|inconvénient', 'Désavantage'),
    ('Duality Dice', r'(?:les )?dés de (?:la )?dualité', 'Dés de dualité'),
    ('Very Close', r'(?:à )?(?:très (?:proche|près)|très courte portée)', 'à Très courte portée'),
    ('Very Far', r'(?:à )?(?:très (?:loin|éloigné)|très longue portée)', 'à Très longue portée'),
    ('Hope', r'espoir', 'Espoir'),
    ('Fear', r'(?:peur|crainte)', 'Peur'),
)


def load_json(path, default):
    return json.loads(path.read_text(encoding='utf-8')) if path.exists() else default


def store_json(path, value):
    temporary = path.with_suffix('.tmp')
    temporary.write_text(json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(',', ':')) + '\n', encoding='utf-8')
    temporary.replace(path)


def mechanics(value):
    return sorted(re.sub(r'\s+', '', item).lower().replace('−', '-') for item in MECHANIC.findall(value))


def terminology(source, french):
    for english, alternatives, preferred in TERMS:
        if re.search(rf'\b(?:{english})\b', source, re.I):
            french = re.sub(rf'\b(?:{alternatives})\b', preferred, french, flags=re.I)
    french = re.sub(r'\bune? ([2-9])\b', r'\1', french)
    return french.replace('▁', ' ').strip().replace(' :', '\u202f:').replace(' ;', '\u202f;').replace(' ?', '\u202f?').replace(' !', '\u202f!')


def chunks(phrase):
    for sentence in SENTENCE.split(phrase):
        words = sentence.split()
        for start in range(0, len(words), 64):
            yield ' '.join(words[start:start + 64])


def translate(texts, tokenizer, engine):
    sentences = [list(chunks(item)) for item in texts]
    all_tokens = [tokenizer.encode(item, out_type=str) for items in sentences for item in items]
    results = engine.translate_batch(all_tokens, batch_type='tokens', max_batch_size=640,
                                     beam_size=2, max_decoding_length=140, repetition_penalty=1.05)
    decoded = iter(tokenizer.decode(hypothesis.hypotheses[0]) for hypothesis in results)
    return [' '.join(next(decoded) for _ in items) for items in sentences]


def restore_mechanics(sources, tokenizer, engine):
    groups = [re.split(f'({MECHANIC.pattern})', source) for source in sources]
    fragments = []
    for group in groups:
        for index in range(0, len(group), 2):
            text = group[index].strip()
            if re.search(r'[a-zA-Z]', text):
                fragments.append((group, index, text))

    translations = iter(translate([text for _, _, text in fragments], tokenizer, engine))
    for group, index, text in fragments:
        group[index] = group[index].replace(text, next(translations), 1)
    return [''.join(group).strip() for group in groups]


def translate_batch(sources, tokenizer, engine):
    drafts = translate(sources, tokenizer, engine)
    needs_repair = [
        index for index, (source, french) in enumerate(zip(sources, drafts))
        if mechanics(source) != mechanics(french)
    ]
    if needs_repair:
        repairs = restore_mechanics([sources[index] for index in needs_repair], tokenizer, engine)
        for index, french in zip(needs_repair, repairs):
            drafts[index] = french
    return drafts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--model', type=Path, default=WORK / 'model/translate-en_fr-1_9')
    args = parser.parse_args()
    dictionary = {key: value.replace('▁', ' ').strip() for key, value in load_json(DICTIONARY, {}).items()}
    remaining = [text for text in load_json(WORK / 'phrases.json', []) if text not in dictionary]
    if not remaining:
        store_json(DICTIONARY, dictionary)
        print('All current phrases have a French dictionary entry.')
        return
    tokenizer = spm.SentencePieceProcessor(model_file=str(args.model / 'sentencepiece.model'))
    engine = ctranslate2.Translator(str(args.model / 'model'), device='cpu', compute_type='int8', inter_threads=4, intra_threads=3)
    failures = []
    for start in range(0, len(remaining), 288):
        batch = remaining[start:start + 288]
        draft = translate_batch(batch, tokenizer, engine)
        for source, french in zip(batch, draft):
            if not french or mechanics(source) != mechanics(french):
                failures.append(source)
                continue
            dictionary[source] = terminology(source, french)
        store_json(DICTIONARY, dictionary)
        print(f'{min(start + len(batch), len(remaining))}/{len(remaining)} text segments checked · {len(failures)} flagged', flush=True)
    store_json(WORK / 'flagged.json', failures)


if __name__ == '__main__':
    main()
