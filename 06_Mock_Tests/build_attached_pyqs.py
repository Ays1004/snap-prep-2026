#!/usr/bin/env python3
"""Turn the 8 PDFs in ~/Desktop/SNAP_Attachments into labelled PYQ mocks.

Run from anywhere:  python3 06_Mock_Tests/build_attached_pyqs.py

The PDFs stay on the Desktop (they are not copied into the repo). Outputs:
  - Exam_Portal/data/questions.js  (appends AT-prefixed questions + mocks 30-37)
  - Exam_Portal/data/docs.js       (adds the new mock documents)
  - Exam_Portal/assets/app.js      (adds cards for the new mocks)
  - 06_Mock_Tests/Mock_30..37/*.md (paper, key, solutions, analysis)
  - 06_Mock_Tests/README.md and Exam_Portal/README.md (updated counts)
All material is labelled third-party / memory-based and unverified.
"""
import glob
import json
import os
import re

import pymupdf

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PORTAL = os.path.join(ROOT, 'Exam_Portal')
ATTACH = os.path.expanduser('~/Desktop/SNAP_Attachments')

PAPERS = [
    dict(mock=30, code='AT30', title='SNAP 2020 paper', pdf='SNAP_2020_Solutions.pdf', year=2020,
         sitting='SNAP 2020 (full paper)', note='Third-party transcription with solutions; older three-section paper.'),
    dict(mock=31, code='AT31', title='SNAP 2022 paper', pdf='SNAP_2022_Solutions.pdf', year=2022,
         sitting='SNAP 2022 (full paper)', note='Third-party transcription with solutions; older three-section paper.'),
    dict(mock=32, code='AT32', title='SNAP 2023 paper', pdf='SNAP_2023_Solutions.pdf', year=2023,
         sitting='SNAP 2023 (full paper)', note='Third-party transcription with solutions; older three-section paper.'),
    dict(mock=34, code='AT34', title='SNAP 2024 paper + solutions', pdf='SNAP_2024_Solutions.pdf', year=2024,
         sitting='SNAP 2024 (full paper)', note='Third-party transcription with solutions; older three-section paper.'),
    dict(mock=33, code='AT33', title='SNAP 2024 question paper', pdf='SNAP_2024_Question_Paper.pdf', year=2024,
         sitting='SNAP 2024 (question paper)', note='Paper-only PDF; answers/solutions paired from the 2024 solutions PDF.'),
    dict(mock=35, code='AT35', title='SNAP 2025 memory-based questions', pdf='SNAP_2025_Memory_based_Questions_with_Solutions.pdf', year=2025,
         sitting='SNAP 2025 (memory-based)', note='Recalled questions; many have no options and are excluded from the timed quiz.', memory=True),
    dict(mock=36, code='AT36', title='SNAP 2025 Test 1 Slot 1', pdf='SNAP_2025_Slot1_Question_Paper_Solutions.pdf', year=2025,
         sitting='SNAP 2025 Test 1 Slot 1', note='Third-party transcription with solutions; 60-minute four-section pattern.'),
    dict(mock=37, code='AT37', title='SNAP 2025 Test 2 (memory-based)', pdf='SNAP_2025_Test2_Memory_based_Solutions.pdf', year=2025,
         sitting='SNAP 2025 Test 2 (memory-based)', note='Recalled questions with solutions; short set.'),
]

HEADERS = [
    ('General English', 'English'), ('GENERAL ENGLISH', 'English'), ('VERBAL ABILITY', 'English'),
    ('Analytical Logical Reasoning', 'LR'), ('ANALYTICAL AND LOGICAL REASONING', 'LR'),
    ('ANALYTICAL and LOGICAL REASONING', 'LR'), ('Analytical and Logical Reasoning', 'LR'),
    ('Analytical & Logical Reasoning', 'LR'), ('Quantitative Aptitude', 'Quant'), ('QA & DI', 'Quant'),
    ('QUANTITATIVE, DATA INTERPRETATION AND DATA SUFFICIENCY', 'Quant'),
    ('Quantitative, DI and Data Sufficiency', 'Quant'),
]
QSTART = re.compile(r'^(Q\s*)?(\d{1,3})[.)]\s*(.*)$')
OPT = re.compile(r'^\(?([a-dA-D1-4])[.)]\s*(.*)$')
ANS = re.compile(r'^Correct Answer:\s*(?:\(([a-dA-D1-4])\)|([a-dA-D1-4])[.)])?\s*(.*)$', re.I)

TOPICS = {
    'English': [('reading comprehension', 'Reading Comprehension'), ('passage', 'Reading Comprehension'),
                ('para', 'Para Jumbles'), ('jumbled', 'Para Jumbles'), ('rearrange', 'Para Jumbles'),
                ('spelling', 'Vocabulary'), ('synonym', 'Vocabulary'), ('antonym', 'Vocabulary'),
                ('meaning', 'Vocabulary'), ('idiom', 'Idioms and Phrases'), ('analogy', 'Analogy'),
                ('blank', 'Fill in the Blanks'), ('grammar', 'Grammar'), ('error', 'Sentence Correction'),
                ('voice', 'Grammar'), ('speech', 'Grammar'), ('article', 'Grammar'),
                ('preposition', 'Grammar'), ('adverb', 'Grammar'), ('noun', 'Grammar'),
                ('sentence', 'Sentence Correction')],
    'LR': [('seating', 'Seating Arrangements'), ('sitting', 'Seating Arrangements'),
           ('blood relation', 'Blood Relations'), ('relation', 'Blood Relations'),
           ('direction', 'Directions'), ('coding', 'Coding Decoding'), ('syllogism', 'Syllogisms'),
           ('assumption', 'Logical Deductions'), ('conclusion', 'Logical Deductions'),
           ('statement', 'Logical Deductions'), ('argument', 'Logical Deductions'),
           ('series', 'Sequences and Series'), ('puzzle', 'Analytical Puzzles'), ('clock', 'Analytical Puzzles'),
           ('calendar', 'Analytical Puzzles'), ('analogy', 'Analogy')],
    'Quant': [('probability', 'Modern Mathematics'), ('permutation', 'Modern Mathematics'),
              ('combination', 'Modern Mathematics'), ('percentage', 'Arithmetic'), ('profit', 'Arithmetic'),
              ('discount', 'Arithmetic'), ('ratio', 'Arithmetic'), ('average', 'Arithmetic'),
              ('speed', 'Arithmetic'), ('work', 'Arithmetic'), ('interest', 'Arithmetic'),
              ('number', 'Number System'), ('remainder', 'Number System'), ('divisible', 'Number System'),
              ('chart', 'Data Interpretation'), ('table', 'Data Interpretation'), ('graph', 'Data Interpretation'),
              ('geometry', 'Geometry and Mensuration'), ('triangle', 'Geometry and Mensuration'),
              ('circle', 'Geometry and Mensuration'), ('area', 'Geometry and Mensuration'),
              ('log', 'Algebra'), ('series', 'Algebra'), ('progression', 'Algebra')],
}


def topic_for(sec, stem):
    low = stem.lower()
    for key, topic in TOPICS[sec]:
        if key in low:
            return topic
    return {'English': 'General English', 'LR': 'Logical Deductions', 'Quant': 'Quantitative Aptitude'}[sec]


def lines_of(pdf):
    out = []
    for page in pymupdf.open(pdf):
        for line in page.get_text().splitlines():
            line = line.replace('\xa0', ' ').replace('\xad', '').strip()
            if line and not re.fullmatch(r'\d{1,3}', line):
                out.append(line)
    return out


def label_index(label):
    if label is None:
        return None
    return int(label) - 1 if label.isdigit() else ord(label.upper()) - 65


def normalize(text):
    return re.sub(r'[^a-z0-9]', '', text.lower())


def parse_pdf(pdf):
    """Return list of dicts: n, stem, options, answer (index or None), answer_text, explanation, section."""
    lines = lines_of(pdf)
    anchors = [i for i, l in enumerate(lines) if ANS.match(l)]
    spans, expected = [], 1
    for a in anchors:
        match = ANS.match(lines[a])
        answer_idx = label_index(match.group(1) or match.group(2))
        candidates = []
        for j in range(a - 1, max(-1, a - 46), -1):
            m = QSTART.match(lines[j])
            if not m:
                continue
            n, rest = int(m.group(2)), m.group(3).strip()
            if not (1 <= n <= 120) or not rest:
                continue
            # numeric-label option/step lines are short; real numbered stems are long
            if not m.group(1) and len(rest) < 20 and n < 10:
                continue
            options = sum(1 for x in lines[j + 1:a] if OPT.match(x))
            if options >= 2 or (options == 0 and answer_idx is None):
                candidates.append((j, n))
        if not candidates:
            continue
        pick = next((c for c in candidates if c[1] == expected), candidates[0])
        spans.append((pick[0], a, pick[1]))
        expected = pick[1] + 1

    spans.sort()
    unique = []
    for span in spans:
        if not unique or span[0] > unique[-1][1]:
            unique.append(span)

    result = []
    for k, (start, ans_line, n) in enumerate(unique):
        end = unique[k + 1][0] if k + 1 < len(unique) else min(len(lines), ans_line + 46)
        options, cur = [], None
        for line in lines[start + 1:ans_line]:
            m = OPT.match(line)
            if m and m.group(2).strip():
                options.append(m.group(2).strip())
                cur = len(options) - 1
            elif (cur is not None and line and '(option)' not in line.lower()
                  and not line.lower().startswith(('solution', 'correct answer'))):
                options[cur] += ' ' + line
        # Some PDFs print the same options twice (numbered, then bracketed) — keep the last set.
        deduped = []
        for option in options:
            key = normalize(option)
            existing = [i for i, o in enumerate(deduped) if normalize(o) == key]
            if existing:
                deduped[existing[-1]] = option
            else:
                deduped.append(option)
        options = deduped
        if len(options) > 4:  # PDFs that print the option set twice keep the last (cleaner) set
            options = options[-4:]

        match = ANS.match(lines[ans_line])
        answer_idx = label_index(match.group(1) or match.group(2))
        answer_text = match.group(3).strip()
        if answer_idx is None and answer_text:
            key = normalize(answer_text)
            hits = [i for i, o in enumerate(options) if key and (key == normalize(o) or key in normalize(o))]
            if len(hits) == 1:
                answer_idx = hits[0]

        explanation = []
        for line in lines[ans_line + 1:end]:
            if line.lower().startswith(('quick tip', 'correct answer')):
                break
            explanation.append(line)
        section = ''
        for j in range(start - 1, -1, -1):
            for header, sec in HEADERS:
                if lines[j] == header:
                    section = sec
                    break
            if section:
                break
        result.append(dict(n=n, stem=QSTART.match(lines[start]).group(3).strip(), options=options,
                           answer=answer_idx, answer_text=answer_text,
                           explanation=' '.join(explanation).strip(), section=section))
    return result


def make_question(paper, item, index):
    sec = item['section'] or 'Quant'
    letter = {'English': 'E', 'LR': 'L', 'Quant': 'Q', 'Ethics': 'T'}[sec]
    # Sequential index (not the printed number): recalled papers restart numbering by section.
    qid = f"{paper['code']}{letter}{index:02d}"
    options = item['options'] or []
    if len(options) != 4:
        options = [f'({chr(65 + i)}) [no options printed in source PDF]' for i in range(4)]
    else:
        options = [f'({chr(65 + i)}) {o}' for i, o in enumerate(options)]
    explanation = item['explanation']
    if explanation.lower().startswith('solution:'):
        explanation = explanation[len('solution:'):].strip()
    if not explanation:
        explanation = f"Correct option is ({chr(65 + item['answer'])}). The source PDF gives the answer but no written explanation."
    return {
        'id': qid,
        'section': sec,
        'topic': topic_for(sec, item['stem']),
        'difficulty': 'Easy' if item['n'] <= 20 else ('Moderate' if item['n'] <= 40 else 'Difficult'),
        'stem': item['stem'],
        'options': options,
        'answer': item['answer'],
        'explanation': explanation,
        'shortcut': '',
        'time': 30 if sec == 'English' else 45,
        'source': f"Desktop/SNAP_Attachments/{paper['pdf']}",
        'year': paper['year'],
        'sitting': paper['sitting'],
        'memory_based': bool(paper.get('memory')),
    }


def usable(q):
    return (q['answer'] is not None and len(q['options']) == 4
            and '[no options printed' not in q['options'][0] and len(q['stem'].strip()) > 15)


def md_escape(s):
    return str(s).replace('|', '\\|').replace('\n', ' ').strip()


def write_docs(paper, items, questions):
    folder = os.path.join(ROOT, '06_Mock_Tests', f"Mock_{paper['mock']:02d}")
    os.makedirs(folder, exist_ok=True)
    src = f"~/Desktop/SNAP_Attachments/{paper['pdf']}"
    takeable = [q for q in questions if usable(q)]
    counts = {}
    for q in questions:
        counts[q['section']] = counts.get(q['section'], 0) + 1

    paper_md = [f"# {paper['title']} — PDF-based PYQ Mock {paper['mock']:02d}", '',
                f"> ⚠️ **Third-party / unverified source**: `{src}`. " +
                f"{len(takeable)} of {len(items)} questions are usable in the timed quiz. " +
                ('Recalled questions — treat as approximate, not an official paper.' if paper.get('memory')
                 else 'Not an official SIU paper.'), '',
                '## Instructions', '',
                f"- **Time:** 60 minutes · **Questions:** {len(items)} · **Marking:** +1 correct, −0.25 wrong, 0 blank.",
                '- This is a *historical* paper: it does not follow the 2026 four-section pattern.', '',
                '| Section | Questions |', '|---|---:|']
    for sec in ['English', 'LR', 'Quant']:
        if counts.get(sec):
            paper_md.append(f"| {sec} | {counts[sec]} |")
    paper_md += ['', '---', '']
    for n, q in enumerate(questions, 1):
        paper_md += [f"**Q{n}.** *{q['topic']} · {q['difficulty']}*", '', q['stem'], '']
        paper_md += [f"- {o}" for o in q['options']]
        if '[no options printed' in q['options'][0]:
            paper_md += ['', f"> ⚠️ No options printed in the source PDF — see `{src}`."]
        paper_md.append('')

    key = [f"# Mock {paper['mock']:02d} — Answer Key ({paper['title']})", '',
           f"> Source: `{src}` · third-party / unverified.", '',
           '| Q | Section | Topic | Answer | Difficulty |', '|---:|---|---|:---:|---|']
    for n, q in enumerate(questions, 1):
        letter = chr(65 + q['answer']) if q['answer'] is not None else '—'
        key.append(f"| {n} | {q['section']} | {md_escape(q['topic'])} | {letter} | {q['difficulty']} |")

    sol = [f"# Mock {paper['mock']:02d} — Detailed Solutions ({paper['title']})", '',
           f"> Explanations transcribed from `{src}` where available.", '']
    for n, q in enumerate(questions, 1):
        sol += [f"### Q{n} — {q['topic']} `{q['difficulty']}` — answer " +
                (f"({chr(65 + q['answer'])})" if q['answer'] is not None else '(not given)'), '', q['stem'], '']
        sol += [f"- {o}" for o in q['options']]
        sol += ['', f"**Answer:** {q['explanation']}", '', '']

    ana = [f"# Mock {paper['mock']:02d} — Performance Analysis ({paper['title']})", '',
           '**Candidate:** ____________  **Date:** ____________  **Time taken:** ____________', '',
           f"> {paper['note']}", '', '## 1. Score summary', '', '| Metric | Value |', '|---|---:|',
           f"| Total score (out of {len(takeable)}) | ____ |", '| Correct answers | ____ |',
           '| Incorrect answers | ____ |', '| Unattempted questions | ____ |',
           '| Accuracy % = correct / attempted × 100 | ____ |', '', '## 2. Section-wise breakdown', '',
           '| Section | Attempted | Correct | Wrong | Accuracy % | Time spent |', '|---|---:|---:|---:|---:|---:|',
           '| General English | | | | | |', '| Analytical & Logical Reasoning | | | | | |',
           '| Quantitative–DI–DS | | | | | |', '', '## 3. Error classification', '',
           '| Q no. | Topic | Concept gap | Silly mistake | Time trap | Guess gone wrong |',
           '|---|---|:---:|:---:|:---:|:---:|', '| | | | | | |']

    for name, content in [('Question_Paper.md', paper_md), ('Answer_Key.md', key),
                          ('Detailed_Solutions.md', sol), ('Performance_Analysis.md', ana)]:
        with open(os.path.join(folder, name), 'w') as f:
            f.write('\n'.join(content).rstrip() + '\n')
    return {f"06_Mock_Tests/Mock_{paper['mock']:02d}/{name}": open(os.path.join(folder, name)).read()
            for name in ['Question_Paper.md', 'Answer_Key.md', 'Detailed_Solutions.md', 'Performance_Analysis.md']}


def write_questions(mock_map):
    path = os.path.join(PORTAL, 'data', 'questions.js')
    src = open(path).read()
    bank = json.loads(re.search(r'^window\.SNAP_BANK = (.*);$', src, re.M).group(1))
    mocks = json.loads(re.search(r'^window\.SNAP_MOCKS = (.*);$', src, re.M).group(1))
    bank = [q for q in bank if not q['id'].startswith('AT')]
    existing = {q['id'] for q in bank}
    for paper, questions in mock_map:
        for q in questions:
            if q['id'] in existing:
                raise SystemExit('duplicate question id: ' + q['id'])
            bank.append(q)
            existing.add(q['id'])
        mocks[str(paper['mock'])] = [q['id'] for q in questions if usable(q)]
    with open(path, 'w') as f:
        f.write('/* Generated from the SNAP workspace. Original questions + labelled PYQ mocks. */\n')
        f.write('window.SNAP_BANK = ' + json.dumps(bank, ensure_ascii=False, separators=(',', ':')) + ';\n')
        f.write('window.SNAP_MOCKS = ' + json.dumps(mocks, ensure_ascii=False, separators=(',', ':')) + ';\n')
    return len(bank)


def write_docs_js(new_docs):
    path = os.path.join(PORTAL, 'data', 'docs.js')
    src = open(path).read()
    docs = json.loads(re.search(r'^window\.SNAP_DOCS = (.*);$', src, re.M).group(1))
    for key in [k for k in docs if re.match(r'06_Mock_Tests/Mock_(30|31|32|33|34|35|36|37)/', k)]:
        del docs[key]
    docs.update(new_docs)
    with open(path, 'w') as f:
        f.write('/* Generated: all workspace Markdown documents. */\n')
        f.write('window.SNAP_DOCS = ' + json.dumps(docs, ensure_ascii=False, separators=(',', ':')) + ';\n')
    return len(docs)


def update_app():
    path = os.path.join(PORTAL, 'assets', 'app.js')
    src = open(path).read()
    start = src.index('  const cards=[];')
    block = '''  const ATTACHED_PDFS=[
    {mock:30, title:'SNAP 2020 paper', meta:'2020 · solutions PDF · third-party, unverified', file:'SNAP_2020_Solutions.pdf'},
    {mock:31, title:'SNAP 2022 paper', meta:'2022 · solutions PDF · third-party, unverified', file:'SNAP_2022_Solutions.pdf'},
    {mock:32, title:'SNAP 2023 paper', meta:'2023 · solutions PDF · third-party, unverified', file:'SNAP_2023_Solutions.pdf'},
    {mock:33, title:'SNAP 2024 question paper', meta:'2024 · paper-only PDF · answers from solutions PDF', file:'SNAP_2024_Question_Paper.pdf'},
    {mock:34, title:'SNAP 2024 paper + solutions', meta:'2024 · solutions PDF · third-party, unverified', file:'SNAP_2024_Solutions.pdf'},
    {mock:35, title:'SNAP 2025 memory-based questions', meta:'2025 · recalled questions · no options on some items', file:'SNAP_2025_Memory_based_Questions_with_Solutions.pdf'},
    {mock:36, title:'SNAP 2025 Test 1 Slot 1', meta:'2025 · solutions PDF · third-party, unverified', file:'SNAP_2025_Slot1_Question_Paper_Solutions.pdf'},
    {mock:37, title:'SNAP 2025 Test 2 (memory-based)', meta:'2025 · recalled questions · short set', file:'SNAP_2025_Test2_Memory_based_Solutions.pdf'}
  ];
  const attachedCards=ATTACHED_PDFS.map(p=>{
    const n=String(p.mock).padStart(2,'0');
    const base=`06_Mock_Tests/Mock_${n}/`;
    const done=(prog.attempts||[]).some(a=>a.label===`Mock ${p.mock}`);
    return `<div class="card">
    <div class="pyq-head"><h3>Mock ${p.mock} — ${esc(p.title)}</h3><span class="badge pyqs">PYQS</span></div>
    <p>${esc(p.meta)} · ${(MOCKS[String(p.mock)]||[]).length} timed questions${done?' · <b>Attempted</b>':''}</p>
    <div class="btn-row">
      <button class="btn small" data-quiz="${p.mock}">▶ Take timed quiz</button>
      <a class="btn small ghost" href="#/doc/${encodeURIComponent(base+'Question_Paper.md')}">Question paper</a>
      <a class="btn small ghost" href="#/doc/${encodeURIComponent(base+'Answer_Key.md')}">Answer key</a>
      <a class="btn small ghost" href="#/doc/${encodeURIComponent(base+'Detailed_Solutions.md')}">Solutions</a>
      <a class="btn small ghost" href="../../SNAP_Attachments/${encodeURIComponent(p.file)}" target="_blank" rel="noopener">Source PDF ↗</a>
    </div>
  </div>`;}).join('');
'''
    if 'const ATTACHED_PDFS=' not in src:
        src = src[:start] + block + src[start:]
    marker = '    <h2>Original SNAP 2026 mocks (20)</h2>'
    if 'PDFs you added on 30 Nov' not in src:
        src = src.replace(marker,
            '    <h2>PDF-based PYQ mocks from the attached papers (30–37)</h2>\n'
            '    <p class="subtitle">The 8 PDFs you added on 30 Nov 2026 are now labelled PYQ mocks. '
            'They are third-party / memory-based and <b>not</b> official SIU papers; questions without printed options '
            'are shown in the paper but excluded from the timed quiz. The source PDFs stay on the Desktop.</p>\n'
            '    <div class="grid cols-2">${attachedCards}</div>\n' + marker)
    with open(path, 'w') as f:
        f.write(src)


def update_readmes(stats, bank_size, docs_size):
    path = os.path.join(ROOT, '06_Mock_Tests', 'README.md')
    src = open(path).read()
    if 'Mock 30–37' not in src:
        rows = ''.join(f"| {p['mock']:02d} | {p['title']} | [QP](Mock_{p['mock']:02d}/Question_Paper.md) | "
                       f"[Key](Mock_{p['mock']:02d}/Answer_Key.md) | [Sol](Mock_{p['mock']:02d}/Detailed_Solutions.md) |\n"
                       for p, _, _ in stats)
        src = src.rstrip() + '\n\n## Mock 30–37 — PYQs from the attached PDFs\n\n' \
              'Built from the 8 PDFs in `~/Desktop/SNAP_Attachments/` (PDFs are not copied into the repo). ' \
              'Third-party / memory-based, unverified. Questions without printed options are excluded from the timed quiz.\n\n' \
              '| Mock | Paper | Question paper | Key | Solutions |\n|---|---|---|---|---|\n' + rows
    with open(path, 'w') as f:
        f.write(src)

    path = os.path.join(PORTAL, 'README.md')
    src = open(path).read()
    src = src.replace('plus 9 PYQ mocks (21–29)', 'plus 17 PYQ mocks (21–37)')
    src = src.replace('2,269 questions (1,845 original + 229 PDF + 184 verified PYQs) + 29 mock sets',
                      f'{bank_size:,} questions (1,845 original + 229 PDF + 184 verified PYQs + '
                      f'{bank_size - 2269} attached-PDF PYQs) + 37 mock sets')
    src = src.replace('all 158 Markdown documents', f'all {docs_size} Markdown documents')
    src = src.replace('all 158 study notes', f'all {docs_size} study notes')
    with open(path, 'w') as f:
        f.write(src)


def main():
    if not os.path.isdir(ATTACH):
        raise SystemExit('attachments folder not found: ' + ATTACH)
    mock_map, new_docs, stats = [], {}, []
    answer_bank = {}  # 2024 question paper borrows answers from the solutions PDF
    for paper in PAPERS:
        if not os.path.exists(os.path.join(ATTACH, paper['pdf'])):
            raise SystemExit('missing PDF: ' + paper['pdf'])
        items = parse_pdf(os.path.join(ATTACH, paper['pdf']))
        if paper['mock'] == 33:
            items = answer_bank['2024']
        questions = [make_question(paper, item, i) for i, item in enumerate(items, 1)]
        if paper['mock'] == 34:
            answer_bank['2024'] = items
        mock_map.append((paper, questions))
        new_docs.update(write_docs(paper, items, questions))
        stats.append((paper, len(items), sum(1 for q in questions if usable(q))))

    bank_size = write_questions(mock_map)
    docs_size = write_docs_js(new_docs)
    update_app()
    update_readmes(stats, bank_size, docs_size)
    for paper, total, usable_count in stats:
        print(f"Mock {paper['mock']:02d}: {paper['title']} — {usable_count}/{total} quiz questions")
    print(f"Bank: {bank_size} questions · docs: {docs_size}")


if __name__ == '__main__':
    main()
