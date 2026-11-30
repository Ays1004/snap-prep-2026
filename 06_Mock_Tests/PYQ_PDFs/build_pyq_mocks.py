#!/usr/bin/env python3
"""Turn the four added PYQ/third-party PDFs into timed mocks.

Run from anywhere:  python3 06_Mock_Tests/PYQ_PDFs/build_pyq_mocks.py
Requires pymupdf (already installed). Outputs:
  - Exam_Portal/data/questions.js  (appends PY22/PY23/PY24/PYSM questions + mock sets 21-24)
  - 06_Mock_Tests/Mock_21..24/*.md (paper, key, solutions, analysis)
  - updates 06_Mock_Tests/README.md
All extracted material is labelled third-party / unverified — not official SIU papers.
"""
import re, os, json, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PDF_DIR = os.path.join(ROOT, '06_Mock_Tests', 'PYQ_PDFs')
PORTAL = os.path.join(ROOT, 'Exam_Portal')
D = os.path.dirname(__file__)

PAPERS = [
    dict(code='PY22', mock=21, name='SNAP 2022 (Cracku)', pdf='snap-2022-question-paper-by-cracku.pdf'),
    dict(code='PY23', mock=22, name='SNAP 2023 (Cracku)', pdf='snap-2023-question-paper-by-cracku.pdf'),
    dict(code='PY24', mock=23, name='SNAP 2024 (Cracku)', pdf='snap-2024-question-paper-by-cracku.pdf'),
    dict(code='PYSM', mock=24, name='SIBM Pune mock',     pdf='snap-mock-test-by-sibm-pune.pdf'),
]

JUNK = (r'^\d+/\d+$', r'^\s*VIDEO SOLUTION\s*$', r'^Join our WhatsApp Community',
        r'^For MBA/CAT Courses:', r'^Download Other Similar Mocks Here', r'^\s*[\d ]{8,}\s*$',
        r'^TAKE THIS MOCK IN EXAM FORMAT$', r'^SNAP Mock Test by SIBM Pune$')


def clean(lines):
    out = []
    for l in lines:
        l = (l.replace('\xa0', ' ').replace('\xad', '').replace('«', 'fi').replace('¬', 'fl')
              .replace('', '').replace('', '').replace('\u200b', '').strip())
        if any(re.fullmatch(p, l) for p in JUNK):
            continue
        if l.lower().startswith('all rights reserved') or l.lower().startswith('permission of cracku'):
            continue
        out.append(l)
    return out


def split_blocks(lines):
    lines = clean(lines)
    ai = next(i for i, l in enumerate(lines) if l == 'Answers')
    ei = next(i for i, l in enumerate(lines) if l == 'Explanations')
    return lines[:ai], lines[ai + 1:ei], lines[ei + 1:]


def parse_answers(ab):
    a = {}
    for l in ab:
        m = re.fullmatch(r'(\d{1,2})\.([A-E])', l)
        if m:
            a[int(m.group(1))] = ord(m.group(2)) - 65
    return a


def parse_explanations(eb):
    ex, i = {}, 0
    def is_start(l):
        return re.fullmatch(r'\d{1,2}\.', l) or re.fullmatch(r'\d{1,2}\.[A-E]', l)
    while i < len(eb):
        m = re.match(r'^(\d{1,2})\.([A-E])?$', eb[i])
        if not m:
            i += 1
            continue
        n, letter, j = int(m.group(1)), m.group(2), i + 1
        if letter is None and j < len(eb) and re.fullmatch(r'[A-E]', eb[j]):
            letter, j = eb[j], j + 1
        txt = []
        while j < len(eb):
            if is_start(eb[j]) or re.match(r'^SNAP (General|\d{4})', eb[j]):
                break
            txt.append(eb[j])
            j += 1
        ex[n] = (letter, ' '.join(t for t in txt if t))
        i = j
    return ex


def parse_instructions(qb):
    ins = []
    for i, l in enumerate(qb):
        m = re.match(r'^Instructions\s*\[\s*(\d+)\s*(?:-\s*(\d+)\s*)?\]', l)
        if not m:
            continue
        start = int(m.group(1))
        end = int(m.group(2)) if m.group(2) else None
        txt, j = [], i + 1
        while j < len(qb) and not re.match(r'^\d{1,2}\.(?:\s|$)', qb[j]):
            txt.append(qb[j])
            j += 1
        full = ' '.join(t for t in txt if t)
        if end is None:
            m2 = re.search(r'following\s+(two|three|four|five|six)\s+questions', full, re.I)
            if m2:
                end = start + {'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6}[m2.group(1).lower()] - 1
        ins.append((start, end, full))
    return ins


SECTION_HEADERS = {
    'VA': 'English', 'Analytical & LR': 'LR', 'QA & DI': 'Quant',
    'General English': 'English', 'Analytical & Logical Reasoning': 'LR', 'QA, DI & Data Sufficiency': 'Quant',
}
def section_at(qb, idx):
    cur = 'English'
    for i, l in enumerate(qb[:idx]):
        for key, sec in SECTION_HEADERS.items():
            if l.endswith(key) or l == 'SNAP ' + key:
                cur = sec
    return cur


def find_options(seg):
    marks = [i for i, l in enumerate(seg) if re.fullmatch(r'[A-E]', l)]
    best = None
    for ia in marks:
        if seg[ia] != 'A':
            continue
        seq = [ia]
        for ch in 'BCDE':
            cand = [i for i in marks if i > seq[-1] and seg[i] == ch]
            if not cand:
                break
            seq.append(cand[0])
        if len(seq) >= 4:
            lens = [seq[k + 1] - seq[k] - 1 for k in range(len(seq) - 1)] + [len(seg) - seq[-1] - 1]
            score = (min(lens), sum(lens))
            if best is None or score > best[0]:
                best = (score, seq)
    return best[1] if best else None


def parse_questions(qb, answers, explanations):
    starts, expected = [], 1
    for i, l in enumerate(qb):
        m = re.match(r'^(\d{1,2})\.(?:\s|$)', l)
        if m and int(m.group(1)) == expected and expected <= 60:
            starts.append(i)
            expected += 1
    instructions = parse_instructions(qb)
    out = []
    for k, st in enumerate(starts):
        n = k + 1
        end = starts[k + 1] if k + 1 < len(starts) else len(qb)
        seg = qb[st:end]
        seq = find_options(seg)
        if not seq:
            continue
        stem_lines = [seg[0][re.match(r'^\d{1,2}\.', seg[0]).end():].strip()] + seg[1:seq[0]]
        stem = ' '.join(x for x in stem_lines if x)
        opts = []
        for j, p in enumerate(seq):
            q = seq[j + 1] if j + 1 < len(seq) else len(seg)
            chunk = seg[p + 1:q]
            if j == len(seq) - 1:
                cut = next((t for t, x in enumerate(chunk) if x.startswith('SNAP ') or x.startswith('Instructions')), len(chunk))
                chunk = chunk[:cut]
            opts.append(' '.join(x for x in chunk if x))
        instr = ''
        for s, e, t in instructions:
            if n == s or (e is not None and s <= n <= e):
                instr = t
        if instr:
            stem = instr + ' ' + stem
        out.append(dict(n=n, section=section_at(qb, st), stem=stem, options=opts,
                        answer=answers.get(n), explanation=explanations.get(n)))
    return out


TOPICS = {
 'English': [
    ('reading comprehension', 'Reading Comprehension'), ('passage', 'Reading Comprehension'),
    ('para', 'Para Jumbles'), ('rearrange', 'Para Jumbles'), ('jumbled', 'Para Jumbles'),
    ('spelling', 'Vocabulary'), ('synonym', 'Vocabulary'), ('antonym', 'Vocabulary'),
    ('meaning', 'Vocabulary'), ('idiom', 'Idioms and Phrases'), ('phrase', 'Idioms and Phrases'),
    ('blank', 'Fill in the Blanks'), ('grammar', 'Grammar'), ('error', 'Sentence Correction'),
    ('voice', 'Grammar'), ('speech', 'Grammar'), ('modal', 'Grammar'), ('tense', 'Grammar'),
    ('preposition', 'Grammar'), ('modifier', 'Sentence Correction'), ('sentence', 'Sentence Correction')],
 'LR': [
    ('seating', 'Seating Arrangements'), ('sitting', 'Seating Arrangements'),
    ('blood relation', 'Blood Relations'), ('direction', 'Directions'), ('coding', 'Coding Decoding'),
    ('syllogism', 'Syllogisms'), ('assumption', 'Logical Deductions'), ('conclusion', 'Logical Deductions'),
    ('statement', 'Logical Deductions'), ('series', 'Sequences and Series'), ('arrangement machine', 'Analytical Puzzles'),
    ('rearranges', 'Analytical Puzzles'), ('puzzle', 'Analytical Puzzles'), ('dice', 'Analytical Puzzles')],
 'Quant': [
    ('probability', 'Modern Mathematics'), ('permutation', 'Modern Mathematics'), ('combination', 'Modern Mathematics'),
    ('percentage', 'Arithmetic'), ('profit', 'Arithmetic'), ('discount', 'Arithmetic'), ('ratio', 'Arithmetic'),
    ('average', 'Arithmetic'), ('speed', 'Arithmetic'), ('work', 'Arithmetic'), ('interest', 'Arithmetic'),
    ('number', 'Number System'), ('divisible', 'Number System'), ('prime', 'Number System'), ('factor', 'Number System'),
    ('chart', 'Data Interpretation'), ('table', 'Data Interpretation'), ('graph', 'Data Interpretation'),
    ('geometry', 'Geometry and Mensuration'), ('triangle', 'Geometry and Mensuration'),
    ('circle', 'Geometry and Mensuration'), ('area', 'Geometry and Mensuration')],
}
def topic_for(sec, stem):
    low = stem.lower()
    for key, topic in TOPICS[sec]:
        if key in low:
            return topic
    return {'English': 'General English', 'LR': 'Logical Deductions', 'Quant': 'Quantitative Aptitude'}[sec]


def make_question(paper, q):
    sec = q['section']
    letter = 'E' if sec == 'English' else ('L' if sec == 'LR' else 'Q')
    qid = f"{paper['code']}{letter}{q['n']:02d}"
    expl_letter, expl_text = q['explanation'] or (None, '')
    if not expl_text:
        expl_text = f"Correct option is ({chr(65 + q['answer'])}). The source PDF gives the answer but no written explanation for this item."
    return {
        'id': qid,
        'section': sec,
        'topic': topic_for(sec, q['stem']),
        'difficulty': 'Easy' if q['n'] <= 20 else ('Moderate' if q['n'] <= 40 else 'Difficult'),
        'stem': q['stem'],
        'options': [f'({chr(65 + i)}) {o or "[image-based option — see source PDF]"}' for i, o in enumerate(q['options'])],
        'answer': q['answer'],
        'explanation': expl_text,
        'shortcut': '',
        'time': 30 if sec == 'English' else 45,
        'source': f"06_Mock_Tests/PYQ_PDFs/{paper['pdf']}",
    }


def usable(q):
    return q['answer'] is not None and all(o.strip() for o in q['options']) and len(q['stem'].strip()) > 20


def write_questions(questions_by_paper, mock_ids):
    path = os.path.join(PORTAL, 'data', 'questions.js')
    src = open(path).read()
    m1 = re.search(r'^window\.SNAP_BANK = (.*);$', src, re.M)
    m2 = re.search(r'^window\.SNAP_MOCKS = (.*);$', src, re.M)
    bank = [q for q in json.loads(m1.group(1)) if not q['id'].startswith('PY')]
    mocks = json.loads(m2.group(1))
    existing = {q['id'] for q in bank}
    for paper, objs in questions_by_paper:
        for q in objs:
            if q['id'] in existing:
                raise SystemExit('duplicate question id: ' + q['id'])
            bank.append(q)
            existing.add(q['id'])
        ids = [q['id'] for q in objs if usable_objs(q)]
        mocks[str(paper['mock'])] = ids
    with open(path, 'w') as f:
        f.write('/* Generated from the SNAP workspace. Original questions + labelled third-party PYQ mocks. */\n')
        f.write('window.SNAP_BANK = ' + json.dumps(bank, ensure_ascii=False, separators=(',', ':')) + ';\n')
        f.write('window.SNAP_MOCKS = ' + json.dumps(mocks, ensure_ascii=False, separators=(',', ':')) + ';\n')


def usable_objs(q):
    return q['answer'] is not None and all(o.strip() and '[image-based' not in o for o in q['options'])


def md_escape(s):
    return str(s).replace('|', '\\|').replace('\n', ' ').strip()


def write_docs(paper, raw, objs):
    folder = os.path.join(ROOT, '06_Mock_Tests', f"Mock_{paper['mock']:02d}")
    os.makedirs(folder, exist_ok=True)
    section_counts = {}
    for q in objs:
        section_counts[q['section']] = section_counts.get(q['section'], 0) + 1
    src = f"06_Mock_Tests/PYQ_PDFs/{paper['pdf']}"
    taken = sum(1 for q in objs if usable_objs(q))

    lines = [f"# {paper['name']} — PYQ-based Mock {paper['mock']:02d}", '',
             f"> ⚠️ **Third-party / unverified paper**, transcribed from [source PDF](../../{src}). Not an official SIU paper. " +
             f"{taken} of {len(objs)} questions are text-readable; the rest are image-based in the PDF and are marked below.", '',
             '## Instructions', '',
             '- **Time:** 60 minutes · **Questions:** ' + str(len(objs)) + f' · **Marking:** +1 correct, −0.25 wrong, 0 blank.',
             '- This is a *historical* paper: it follows the older three-section pattern below, **not** the 2026 four-section pattern (no Ethics section).',
             '- Source copyright belongs to the publisher; this transcription is for personal offline study.', '',
             '| Section | Questions |', '|---|---:|']
    for sec in ['English', 'LR', 'Quant']:
        if section_counts.get(sec):
            lines.append(f"| { {'English':'General English','LR':'Analytical & Logical Reasoning','Quant':'Quantitative–DI–DS'}[sec] } | {section_counts[sec]} |")
    lines += ['', '---', '']
    for n, q in enumerate(objs, 1):
        lines += [f"**Q{n}.** *{q['topic']} · {q['difficulty']}*", '', q['stem'], '']
        for i, o in enumerate(q['options']):
            lines.append(f"- {o}")
        if not usable_objs(q):
            lines += ['', f"> ⚠️ Image-based option(s) in the source PDF — open the [source PDF](../../{src}) for this question."]
        lines.append('')
    open(os.path.join(folder, 'Question_Paper.md'), 'w').write('\n'.join(lines) + '\n')

    key = [f"# Mock {paper['mock']:02d} — Answer Key ({paper['name']})", '',
           f"> Source: [PDF](../../{src}) · third-party, unverified. Check only after finishing.", '',
           '| Q | Section | Topic | Answer | Difficulty |', '|---:|---|---|:---:|---|']
    for n, q in enumerate(objs, 1):
        key.append(f"| {n} | {q['section']} | {md_escape(q['topic'])} | {chr(65 + q['answer'])} | {q['difficulty']} |")
    open(os.path.join(folder, 'Answer_Key.md'), 'w').write('\n'.join(key) + '\n')

    sol = [f"# Mock {paper['mock']:02d} — Detailed Solutions ({paper['name']})", '',
           f"> Explanations transcribed from the [source PDF](../../{src}) where available.", '']
    for n, q in enumerate(objs, 1):
        sol += [f"### Q{n} — {q['topic']} `{q['difficulty']}` — answer ({chr(65 + q['answer'])})", '',
                q['stem'], '']
        sol += [f"- {o}" for o in q['options']]
        sol += ['', f"**Answer: ({chr(65 + q['answer'])})** — {q['explanation']}", '', '']
    open(os.path.join(folder, 'Detailed_Solutions.md'), 'w').write('\n'.join(sol) + '\n')

    ana = [f"# Mock {paper['mock']:02d} — Performance Analysis ({paper['name']})", '',
           '**Candidate:** ____________  **Date:** ____________  **Time taken:** ____________', '',
           '> Historical three-section paper (no Ethics). Compare your *learning*, not your 2026 simulated score.', '',
           '## 1. Score summary', '', '| Metric | Value |', '|---|---:|',
           '| Total score (out of ' + str(len(objs)) + ') | ____ |',
           '| Correct answers | ____ |', '| Incorrect answers | ____ |', '| Unattempted questions | ____ |',
           '| Accuracy % = correct / attempted × 100 | ____ |', '| Score without negative marking | ____ |', '',
           '## 2. Section-wise breakdown', '',
           '| Section | Attempted | Correct | Wrong | Accuracy % | Time spent |', '|---|---:|---:|---:|---:|---:|',
           '| General English | | | | | |', '| Analytical & Logical Reasoning | | | | | |',
           '| Quantitative–DI–DS | | | | | |', '',
           '## 3. Error classification (tick one per wrong answer)', '',
           '| Q no. | Topic | Concept gap | Silly mistake | Time trap | Guess gone wrong |',
           '|---|---|:---:|:---:|:---:|:---:|', '| | | | | | |', '',
           '## 4. Topics causing the most errors', '',
           '1. ____________________ (____ errors)\n2. ____________________ (____ errors)\n3. ____________________ (____ errors)', '',
           '## 5. Questions where too much time was spent', '',
           'Q ______ (____ min) · Q ______ (____ min) · Q ______ (____ min)']
    open(os.path.join(folder, 'Performance_Analysis.md'), 'w').write('\n'.join(ana) + '\n')


def update_readme(stats):
    path = os.path.join(ROOT, '06_Mock_Tests', 'README.md')
    src = open(path).read()
    rows = ''.join(f"| {p['mock']:02d} | [QP](Mock_{p['mock']:02d}/Question_Paper.md) | [Key](Mock_{p['mock']:02d}/Answer_Key.md) | "
                   f"[Sol](Mock_{p['mock']:02d}/Detailed_Solutions.md) | [Analysis](Mock_{p['mock']:02d}/Performance_Analysis.md) |\n"
                   for p in PAPERS)
    if 'PYQ-derived mocks' not in src:
        src = src.replace('\n## Rules', '\n## PYQ-derived mocks (21–24) — third-party, unverified\n\n'
                          '| Mock | Question paper | Answer key | Solutions | Analysis |\n|---|---|---|---|---|\n' + rows +
                          '\nBuilt from the PDFs in [PYQ_PDFs/](PYQ_PDFs/README.md). These are historical three-section papers, '
                          'not official SIU papers and not the 2026 pattern. Image-based questions are marked in the paper.\n\n## Rules')
    open(path, 'w').write(src)


def update_portal_docs():
    path = os.path.join(PORTAL, 'data', 'docs.js')
    src = open(path).read()
    m = re.search(r'^window\.SNAP_DOCS = (.*);$', src, re.M)
    docs = json.loads(m.group(1))
    for paper in PAPERS:
        folder = os.path.join(ROOT, '06_Mock_Tests', f"Mock_{paper['mock']:02d}")
        for name in ['Question_Paper.md', 'Answer_Key.md', 'Detailed_Solutions.md', 'Performance_Analysis.md']:
            rel = f"06_Mock_Tests/Mock_{paper['mock']:02d}/{name}"
            docs[rel] = open(os.path.join(folder, name)).read()
    with open(path, 'w') as f:
        f.write('/* Generated: all workspace Markdown documents. */\n')
        f.write('window.SNAP_DOCS = ' + json.dumps(docs, ensure_ascii=False, separators=(',', ':')) + ';\n')


def extract_text(pdf_path):
    import pymupdf
    doc = pymupdf.open(pdf_path)
    return [line for page in doc for line in page.get_text().splitlines()]


def main():
    all_objs, stats = [], []
    for paper in PAPERS:
        qb, ab, eb = split_blocks(extract_text(os.path.join(PDF_DIR, paper['pdf'])))
        raw = parse_questions(qb, parse_answers(ab), parse_explanations(eb))
        objs = [make_question(paper, q) for q in raw]
        for q, obj in zip(raw, objs):
            if not usable(q):
                obj['options'] = [f'({chr(65 + i)}) [image-based option — see source PDF]' for i in range(4)]
        all_objs.append((paper, objs))
        write_docs(paper, raw, objs)
        stats.append((paper, len(objs), sum(1 for q in raw if usable(q))))
    write_questions(all_objs, None)
    update_portal_docs()
    update_readme(stats)
    for paper, total, taken in stats:
        print(f"Mock {paper['mock']:02d}: {paper['name']} — {taken}/{total} questions transcribed")


if __name__ == '__main__':
    main()
