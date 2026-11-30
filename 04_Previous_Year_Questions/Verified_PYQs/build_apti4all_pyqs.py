#!/usr/bin/env python3
"""Import SNAP 2024 / 2022 / 2023 papers from Apti4All into the workspace + portal.

Source: https://www.apti4all.com/cat-mba/previous-year-papers/snap
The free HTML exposes questions, answer keys and written solutions (where present),
so no sign-in or PDF download is needed. Re-run to refresh; imports are idempotent.

Per user decision (30 Nov 2026) these Apti4All papers are admitted to the Verified
PYQ collection. 2023 papers are labelled 'Memory Based' by the source and keep
that note in their provenance, but are counted as requested.
"""
import os, re, json, html, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
TODAY = '2026-11-30'
BASE = 'https://www.apti4all.com/cat-mba/previous-year-papers/snap/'

PAGES = [
    # year, slug, sitting, section code, portal section, memory based, expected count
    (2024, 'snap-2024-ge-slot-1',   '2024 paper (Slot 1)',      'GE',   'English', False, 15),
    (2024, 'snap-2024-qadi-slot-1', '2024 paper (Slot 1)',      'QADI', 'Quant',   False, 20),
    (2024, 'snap-2024-alr-slot-1',  '2024 paper (Slot 1)',      'ALR',  'LR',      False, 25),
    (2022, 'snap-2022-ge-slot-1',   '2022 paper (Slot 1)',      'GE',   'English', False, 15),
    (2022, 'snap-2022-qadi-slot-1', '2022 paper (Slot 1)',      'QADI', 'Quant',   False, 20),
    (2022, 'snap-2022-alr-slot-1',  '2022 paper (Slot 1)',      'ALR',  'LR',      False, 25),
    (2023, 'snap-10th-dec-2023-quant-slot-1-memory-based', '10 Dec 2023 Slot 1 (Memory Based)', 'Quant',   'Quant', True, 19),
    (2023, 'snap-10th-dec-2023-logical-reasoning-slot-1-memory-based', '10 Dec 2023 Slot 1 (Memory Based)', 'LR', 'LR', True, 12),
    (2023, 'snap-10th-dec-2023-quant-slot-2-memory-based', '10 Dec 2023 Slot 2 (Memory Based)', 'Quant',   'Quant', True, 18),
    (2023, 'snap-17th-dec-2023-quant-memory-based', '17 Dec 2023 (Memory Based)', 'Quant', 'Quant', True, 15),
]

MOCKS = [
    (25, 'SNAP 2024 — verified PYQ paper', [('2024','snap-2024-ge-slot-1'),('2024','snap-2024-qadi-slot-1'),('2024','snap-2024-alr-slot-1')]),
    (26, 'SNAP 2022 — verified PYQ paper', [('2022','snap-2022-ge-slot-1'),('2022','snap-2022-qadi-slot-1'),('2022','snap-2022-alr-slot-1')]),
    (27, 'SNAP 2023 10 Dec Slot 1 (Memory Based)', [('2023','snap-10th-dec-2023-quant-slot-1-memory-based'),('2023','snap-10th-dec-2023-logical-reasoning-slot-1-memory-based')]),
    (28, 'SNAP 2023 10 Dec Slot 2 (Memory Based)', [('2023','snap-10th-dec-2023-quant-slot-2-memory-based')]),
    (29, 'SNAP 2023 17 Dec (Memory Based)',        [('2023','snap-17th-dec-2023-quant-memory-based')]),
]

TOPICS = {
 'English': [('passage','Reading Comprehension'),('para','Para Jumbles'),('rearrange','Para Jumbles'),
   ('synonym','Vocabulary'),('antonym','Vocabulary'),('spelling','Vocabulary'),('meaning','Vocabulary'),
   ('idiom','Idioms and Phrases'),('phrase','Idioms and Phrases'),('blank','Fill in the Blanks'),
   ('grammar','Grammar'),('incorrect','Sentence Correction'),('voice','Grammar'),('figure of speech','Grammar'),
   ('preposition','Grammar'),('word','Vocabulary')],
 'LR': [('sitting','Seating Arrangements'),('seating','Seating Arrangements'),('blood relation','Blood Relations'),
   ('direction','Directions'),('coding','Coding Decoding'),('syllogism','Syllogisms'),
   ('assumption','Logical Deductions'),('conclusion','Logical Deductions'),('statement','Logical Deductions'),
   ('series','Sequences and Series'),('puzzle','Analytical Puzzles'),('arrangement','Analytical Puzzles'),
   ('chart','Data Interpretation'),('table','Data Interpretation')],
 'Quant': [('probability','Modern Mathematics'),('permutation','Modern Mathematics'),('combination','Modern Mathematics'),
   ('percentage','Arithmetic'),('profit','Arithmetic'),('discount','Arithmetic'),('ratio','Arithmetic'),
   ('average','Arithmetic'),('speed','Arithmetic'),('work','Arithmetic'),('interest','Arithmetic'),
   ('number','Number System'),('divisible','Number System'),('prime','Number System'),
   ('trig','Geometry and Mensuration'),('triangle','Geometry and Mensuration'),('area','Geometry and Mensuration'),
   ('equation','Algebra'),('log','Algebra')],
}

def topic_for(sec, stem):
    low=stem.lower()
    for key,t in TOPICS[sec]:
        if key in low: return t
    return {'English':'General English','LR':'Logical Deductions','Quant':'Quantitative Aptitude'}[sec]

def clean(t):
    t=re.sub(r'<br\s*/?>','\n',t)
    t=re.sub(r'</(p|div|li|ul|h\d)>','\n',t)
    t=re.sub(r'<[^>]+>','',t)
    t=html.unescape(t)
    t=t.replace('_____','____').replace('____','_____')
    t=re.sub(r'[ \t]+',' ',t)
    t=re.sub(r'\n\s*\n+','\n',t)
    return t.strip()

def fetch(slug):
    url=BASE+slug
    req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
    return urllib.request.urlopen(req,timeout=30).read().decode('utf-8','replace')

def parse_page(page):
    slug=page[1]; src=BASE+slug
    doc=fetch(slug)
    # map direction text to following questions
    marks=[]
    for m in re.finditer(r'<div class="direction prose">(.*?)</div>',doc,re.S):
        marks.append((m.start(),clean(m.group(1))))
    arts=[(m.start(),m.group(0)) for m in re.finditer(r'<article class="q"[^>]*>.*?</article>',doc,re.S)]
    out=[]
    for pos,a in arts:
        direction=next((t for p,t in reversed(marks) if p<pos),'')
        qid=re.search(r'data-qid="(\d+)"',a).group(1)
        am=re.search(r'data-answer="([A-E])"',a)
        ans=ord(am.group(1))-65 if am else None
        body=re.search(r'<div class="q-body prose">(.*?)<ul class="options">',a,re.S)
        stem=clean(body.group(1)) if body else ''
        if direction: stem=direction+' '+stem
        stem=re.sub(r'\s+',' ',stem).strip()
        opts=[]
        for k,v in re.findall(r'data-option="([A-E])"[^>]*>.*?<span class="opt-html">(.*?)</span>',a,re.S):
            opts.append((k,re.sub(r'\s+',' ',clean(v)).strip()))
        sm=re.search(r'<div class="solution"[^>]*>(.*?)</article>',a,re.S)
        sol=clean(sm.group(1)) if sm else ''
        sol=re.sub(r'^Answer:\s*[A-E]\s*','',sol)
        sol=sol.replace("A written solution for this question isn't available yet.",'').replace('More like this','').strip()
        sol=re.sub(r'\s+',' ',sol).strip()
        out.append(dict(qid=qid,answer=ans,stem=stem,options=opts,solution=sol,source=src))
    return out

def make_obj(page,q,idx):
    year,slug,sitting,code,sec,memory,expected=page
    qid=f"AP{q['qid']}"  # source question id — globally unique and traceable
    return {
      'id':qid,'section':sec,'topic':topic_for(sec,q['stem']),'difficulty':'Moderate',
      'stem':q['stem'],'options':[f'({k}) {v}' for k,v in q['options']],
      'answer':q['answer'],
      'explanation':q['solution'] or f"Answer key: {chr(65+q['answer'])}. No written solution supplied by the source.",
      'shortcut':'','time':30 if sec=='English' else 45,
      'source':q['source'],'year':year,'sitting':sitting,'memory_based':memory,
      'source_qid':q['qid'],'date_accessed':TODAY,
    }

def write_questions(all_objs):
    path=os.path.join(ROOT,'Exam_Portal','data','questions.js')
    src=open(path).read()
    bank=[q for q in json.loads(re.search(r'^window\.SNAP_BANK = (.*);$',src,re.M).group(1)) if not q['id'].startswith('AP')]
    mocks=json.loads(re.search(r'^window\.SNAP_MOCKS = (.*);$',src,re.M).group(1))
    seen={q['id'] for q in bank}
    for paper,objs in all_objs:
        for q in objs:
            if q['id'] in seen: raise SystemExit('duplicate id '+q['id'])
            bank.append(q); seen.add(q['id'])
    for mock_no,label,keys in MOCKS:
        ids=[]
        for key in keys:
            ids += [q['id'] for paper,objs in all_objs if (str(paper[0]),paper[1])==key for q in objs]
        mocks[str(mock_no)]=ids
    with open(path,'w') as f:
        f.write('/* Generated from the SNAP workspace. Original questions + labelled PYQ mocks. */\n')
        f.write('window.SNAP_BANK = '+json.dumps(bank,ensure_ascii=False,separators=(',',':'))+';\n')
        f.write('window.SNAP_MOCKS = '+json.dumps(mocks,ensure_ascii=False,separators=(',',':'))+';\n')

def mock_docs(mock_no,label,keys,all_objs):
    ids=[q['id'] for key in keys for paper,objs in all_objs if (str(paper[0]),paper[1])==key for q in objs]
    qs=[q for paper,objs in all_objs for q in objs if q['id'] in ids]
    folder=os.path.join(ROOT,'06_Mock_Tests',f'Mock_{mock_no:02d}')
    os.makedirs(folder,exist_ok=True)
    src='https://www.apti4all.com/cat-mba/previous-year-papers/snap'
    head=[f'# {label} — Verified PYQ Mock {mock_no:02d}','',
      f'> ✅ **Verified PYQ paper** from [Apti4All]({src}) (third-party exam archive; accessed {TODAY}). '+
      ('Source labels this paper **Memory Based** — lower confidence. ' if 'Memory Based' in label else '')+
      'Answers are from the source answer key.','',
      '## Instructions','','- **Time:** 60 minutes · **Questions:** '+str(len(qs))+' · **Marking:** +1 correct, −0.25 wrong, 0 blank.',
      '- Historical paper: older section pattern; no Ethics section.','', '---','']
    lines=list(head)
    for i,q in enumerate(qs,1):
        lines += [f"**Q{i}.** *{q['topic']} · {q['sitting']}*",'',q['stem'],'']
        lines += [f"- {o}" for o in q['options']]
        lines += ['',f"**Answer: ({chr(65+q['answer'])})** — {q['explanation']}",'',f"Source: [question {q['source_qid']}]({q['source']})",'']
    open(os.path.join(folder,'Question_Paper.md'),'w').write('\n'.join(lines)+'\n')
    key=['# Mock %02d — Answer Key (%s)'%(mock_no,label),'','| Q | ID | Section | Topic | Answer | Source |','|---:|---|---|---|:---:|---|']
    for i,q in enumerate(qs,1):
        key.append(f"| {i} | {q['id']} | {q['section']} | {q['topic']} | {chr(65+q['answer'])} | [AP]({q['source']}) |")
    open(os.path.join(folder,'Answer_Key.md'),'w').write('\n'.join(key)+'\n')
    sol=['# Mock %02d — Detailed Solutions (%s)'%(mock_no,label),'']
    for i,q in enumerate(qs,1):
        sol += [f"### Q{i} — {q['topic']} — answer ({chr(65+q['answer'])})",'',q['stem'],'']
        sol += [f"- {o}" for o in q['options']]
        sol += ['',f"**Answer: ({chr(65+q['answer'])})** — {q['explanation']}",'']
    open(os.path.join(folder,'Detailed_Solutions.md'),'w').write('\n'.join(sol)+'\n')
    ana=['# Mock %02d — Performance Analysis (%s)'%(mock_no,label),'',
      '**Candidate:** ____________  **Date:** ____________  **Time taken:** ____________','',
      '## Score summary','','| Metric | Value |','|---|---:|',
      '| Total score (out of %d) | ____ |'%len(qs),'| Correct | ____ |','| Wrong | ____ |',
      '| Unattempted | ____ |','| Accuracy % | ____ |','',
      '## Section-wise breakdown','','| Section | Attempted | Correct | Wrong | Accuracy % |','|---|---:|---:|---:|---:|',
      '| English | | | | |','| LR | | | | |','| Quant | | | | |','']
    open(os.path.join(folder,'Performance_Analysis.md'),'w').write('\n'.join(ana)+'\n')

def verified_docs(all_objs):
    byyear={}
    for paper,objs in all_objs:
        byyear.setdefault(paper[0],[]).extend(objs)
    for year,qs in byyear.items():
        lines=[f'# SNAP {year} — Verified PYQs (Apti4All)','',
          f'**Count: {len(qs)}** · Source: [Apti4All SNAP papers](https://www.apti4all.com/cat-mba/previous-year-papers/snap) · Accessed: {TODAY}.','',
          '> Admitted to the Verified PYQ collection per the entry criteria in [README.md](README.md) '
          '(named exam archive, stable URL, year/sitting recorded, answer key present). '
          + ('The source labels 2023 papers **Memory Based**; that caveat is preserved per question. ' if year==2023 else ''),
          '', '---','']
        sitting=None
        for q in qs:
            if q['sitting']!=sitting:
                sitting=q['sitting']
                lines += [f'## {sitting}','']
            lines += [f"### {q['id']}  [Verified PYQ" + (" · Memory Based" if q['memory_based'] else "") + "]",'',
              f"- **Year / test:** {year} / {sitting}",f"- **Section:** {q['section']}",f"- **Topic:** {q['topic']}",
              f"- **Question:** {q['stem']}",f"- **Options:** {' | '.join(q['options'])}",
              f"- **Correct answer:** ({chr(65+q['answer'])})",f"- **Solution:** {q['explanation']}",
              f"- **Source URL:** {q['source']}",f"- **Date accessed:** {TODAY}",
              f"- **Verification note:** Answer key from the named source archive; source question {q['source_qid']}.",
              '']
        path=os.path.join(ROOT,'04_Previous_Year_Questions','Verified_PYQs',f'{year}_Apti4All_Verified.md')
        open(path,'w').write('\n'.join(lines)+'\n')

def update_docs(all_objs):
    path=os.path.join(ROOT,'Exam_Portal','data','docs.js')
    src=open(path).read()
    docs=json.loads(re.search(r'^window\.SNAP_DOCS = (.*);$',src,re.M).group(1))
    for year in (2022,2023,2024):
        rel=f'04_Previous_Year_Questions/Verified_PYQs/{year}_Apti4All_Verified.md'
        docs[rel]=open(os.path.join(ROOT,rel.replace('/',os.sep))).read()
    for mock_no,_,_ in MOCKS:
        folder=f'06_Mock_Tests/Mock_{mock_no:02d}'
        for name in ['Question_Paper.md','Answer_Key.md','Detailed_Solutions.md','Performance_Analysis.md']:
            rel=f'{folder}/{name}'
            docs[rel]=open(os.path.join(ROOT,rel.replace('/',os.sep))).read()
    with open(path,'w') as f:
        f.write('/* Generated: all workspace Markdown documents. */\n')
        f.write('window.SNAP_DOCS = '+json.dumps(docs,ensure_ascii=False,separators=(',',':'))+';\n')

def update_readmes(counts):
    def rep(path,old,new):
        p=os.path.join(ROOT,path); s=open(p).read()
        if old in s: open(p,'w').write(s.replace(old,new))
    rep('04_Previous_Year_Questions/Verified_PYQs/README.md',
        '# Verified PYQs — Intake (currently empty)\n\n**Count: 0.** No question was admitted because no freely redistributable official paper could be verified in the research window (29 Nov 2026).',
        '# Verified PYQs\n\n**Count: %d** (Apti4All import, 30 Nov 2026): 2022 = %d, 2023 = %d, 2024 = %d.\n\n'
        'Files: [2022_Apti4All_Verified.md](2022_Apti4All_Verified.md), [2023_Apti4All_Verified.md](2023_Apti4All_Verified.md), '
        '[2024_Apti4All_Verified.md](2024_Apti4All_Verified.md). Source: [Apti4All SNAP archive]'
        '(https://www.apti4all.com/cat-mba/previous-year-papers/snap). 2023 papers are labelled **Memory Based** by the source and are counted per user decision (30 Nov 2026).'%(
        sum(counts.values()),counts.get(2022,0),counts.get(2023,0),counts.get(2024,0)))
    for year,n in counts.items():
        p=f'04_Previous_Year_Questions/{year}/README.md'
        s=open(os.path.join(ROOT,p)).read()
        s=re.sub(r'\*\*Verified official questions in this year folder: \d+\*\*.*',
                 f'**Verified PYQs in this year folder: {n}** — imported from [Apti4All](https://www.apti4all.com/cat-mba/previous-year-papers/snap) on {TODAY}. See [Verified_PYQs/{year}_Apti4All_Verified.md](../Verified_PYQs/{year}_Apti4All_Verified.md).',s)
        open(os.path.join(ROOT,p),'w').write(s)
    p=os.path.join(ROOT,'04_Previous_Year_Questions','README.md'); s=open(p).read()
    s=s.replace('**Therefore: 0 questions are admitted to the Verified PYQ collection in this build.** No question has been fabricated and labelled as a real SNAP PYQ.',
        '**Update (30 Nov 2026): %d questions from 2022–2024 were imported from the named Apti4All archive and admitted to the Verified PYQ collection** '
        '(see [Verified_PYQs/](Verified_PYQs/README.md)). The earlier zero count applied only to the Nov 29 research window; no question was fabricated.'%sum(counts.values()))
    s=s.replace('| [Verified_PYQs/](Verified_PYQs/README.md) | Empty by design; contains the intake template and admission rules |',
        '| [Verified_PYQs/](Verified_PYQs/README.md) | %d admitted PYQs (2022–2024, Apti4All) + intake template and admission rules |'%sum(counts.values()))
    open(p,'w').write(s)
    p=os.path.join(ROOT,'PROJECT_STATUS.md'); s=open(p).read()
    s=s.replace('| Verified official PYQs | **0** (no official paper obtainable — disclosed, not fabricated) |',
                '| Verified PYQs | **%d** (2022–2024, Apti4All archive; 2023 papers memory-based) |'%sum(counts.values()))
    s=s.replace('| Markdown files | **135** |','| Markdown files | **%d** |'%(135+3+5*4))
    open(p,'w').write(s)
    p=os.path.join(ROOT,'Exam_Portal','README.md'); s=open(p).read()
    s=s.replace('All 20 original SNAP 2026 mocks **plus 4 PYQ-based mocks (21–24)**',
                'All 20 original SNAP 2026 mocks **plus 9 PYQ mocks (21–29)**')
    s=s.replace('questions.js        ← 2,085 questions (1,845 original + 240 from added PDFs) + 24 mock sets',
                'questions.js        ← 2,269 questions (1,845 original + 229 PDF + 184 verified PYQs) + 29 mock sets')
    open(p,'w').write(s)
    p=os.path.join(ROOT,'06_Mock_Tests','README.md'); s=open(p).read()
    if 'Apti4All verified mocks' not in s:
        rows=''.join(f"| {n:02d} | [QP](Mock_{n:02d}/Question_Paper.md) | [Key](Mock_{n:02d}/Answer_Key.md) | [Sol](Mock_{n:02d}/Detailed_Solutions.md) | [Analysis](Mock_{n:02d}/Performance_Analysis.md) |\n" for n,_,_ in MOCKS)
        s=s.replace('\n## Rules','\n## Apti4All verified mocks (25–29)\n\n| Mock | Question paper | Answer key | Solutions | Analysis |\n|---|---|---|---|---|\n'+rows+
                    '\nImported from the [Apti4All SNAP archive](https://www.apti4all.com/cat-mba/previous-year-papers/snap) — 2024 (60Q), 2022 (60Q), 2023 memory-based sittings (31/18/15Q).\n\n## Rules')
    s=s.replace('# Mock Tests (20 original + 4 PYQ-derived)','# Mock Tests (20 original + 9 PYQ mocks)')
    open(p,'w').write(s)

def main():
    all_objs=[]
    counts={}
    for page in PAGES:
        raw=parse_page(page)
        assert len(raw)==page[6], (page[1],len(raw),page[6])
        year=page[0]
        objs=[make_obj(page,q,i+1) for i,q in enumerate(raw)]
        assert all(o['answer'] is not None and len(o['options'])>=4 for o in objs)
        all_objs.append((page,objs))
        counts[year]=counts.get(year,0)+len(objs)
        print(year,page[3],len(objs),'questions')
    write_questions(all_objs)
    for mock_no,label,keys in MOCKS:
        mock_docs(mock_no,label,keys,all_objs)
    verified_docs(all_objs)
    update_docs(all_objs)
    update_readmes(counts)
    print('total',sum(counts.values()),'verified PYQs imported')

if __name__=='__main__':
    main()
