/* SNAP 2026 Exam Portal — offline SPA. Data lives in data/*.js loaded before this file. */
(function(){
'use strict';

const BANK = window.SNAP_BANK || [];
const MOCKS = window.SNAP_MOCKS || {};
const DOCS = window.SNAP_DOCS || {};
const BY_ID = new Map(BANK.map(q => [q.id, q]));
const SECTION_LABEL = {
  Quant:'Quantitative Aptitude', LR:'Logical Reasoning',
  English:'General English', Ethics:'Ethics & Values'
};
const EXAM = new Date('2026-12-13T09:00:00');
const PKEY = 'snapPortal.v1';

/* ---------------- progress ---------------- */
function loadProgress(){
  try { return JSON.parse(localStorage.getItem(PKEY)) || {}; } catch(e){ return {}; }
}
let prog = Object.assign({seen:{}, answers:{}, flagged:{}, attempts:[]}, loadProgress());
function saveProgress(){ try{ localStorage.setItem(PKEY, JSON.stringify(prog)); }catch(e){} }

/* ---------------- progress backup ---------------- */
const BACKUP_VERSION = 1;
function updateProgressNote(){
  const el=document.getElementById('progressNote'); if(!el) return;
  const n=(prog.attempts||[]).length;
  const backup=prog.lastExport ? ' · Backed up '+new Date(prog.lastExport).toLocaleDateString() : ' · Not backed up yet';
  el.textContent=`${n} quiz attempt${n===1?'':'s'} in this browser${backup}. Export to save a file copy.`;
}
function exportProgress(){
  prog.lastExport = new Date().toISOString();
  saveProgress(); updateProgressNote();
  const payload={app:'SNAP 2026 Exam Portal',key:PKEY,version:BACKUP_VERSION,exportedAt:prog.lastExport,progress:prog};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.download='snap-progress-'+prog.lastExport.slice(0,10)+'.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast('Progress exported — keep the JSON inside Exam_Portal/progress/.');
}
function obj(o){ return (o && typeof o==='object' && !Array.isArray(o)) ? o : {}; }
function attemptKey(a){ return JSON.stringify([a&&a.label,a&&a.date,a&&a.score,a&&a.total]); }
function importProgress(data){
  const p = data && data.progress ? data.progress : data;
  if(!p || typeof p!=='object' || Array.isArray(p)) throw new Error('That file does not contain portal progress.');
  const incoming=obj(p);
  prog.seen    = Object.assign({}, obj(incoming.seen), obj(prog.seen));
  prog.answers = Object.assign({}, obj(incoming.answers), obj(prog.answers));
  prog.flagged = Object.assign({}, obj(incoming.flagged), obj(prog.flagged));
  const existing=(prog.attempts||[]).filter(a=>a && typeof a==='object');
  const keys=new Set(existing.map(attemptKey));
  let added=0;
  (Array.isArray(incoming.attempts)?incoming.attempts:[]).forEach(a=>{
    if(!a || typeof a!=='object') return;
    const k=attemptKey(a);
    if(!keys.has(k)){ keys.add(k); existing.push(a); added++; }
  });
  prog.attempts=existing;
  saveProgress(); applyTheme(); updateProgressNote(); route();
  toast(`Imported ${added} new attempt${added===1?'':'s'}; existing progress kept.`);
}
function applyTheme(){
  const dark = prog.theme==='dark';
  document.body.classList.toggle('dark',dark);
  const b=document.getElementById('themeBtn');
  if(b){ b.textContent = dark?'☀️':'🌙'; b.title = dark?'Switch to light mode':'Switch to dark mode'; }
}
function toast(msg){
  const el=document.getElementById('toast');
  el.textContent=msg; el.classList.add('show');
  clearTimeout(toast._t); toast._t=setTimeout(()=>el.classList.remove('show'),2200);
}

/* ---------------- utils ---------------- */
function esc(s){ return String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function daysLeft(){
  const d = Math.ceil((EXAM - new Date())/86400000);
  if (d > 0) return d + ' days to Test 1';
  if (d >= -13) return 'Exam window in progress';
  return 'SNAP 2026 cycle complete';
}
function fmtTime(sec){
  sec=Math.max(0,sec);
  return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
}
function badge(diff){ return `<span class="badge ${(diff||'').toLowerCase()}">${esc(diff)}</span>`; }
function sectionPath(p){
  const parts=p.split('/');
  return parts.slice(0,-1).join('/') || '(root)';
}

/* ---------------- markdown (lightweight, offline) ---------------- */
function texReadable(s){
  return s.replace(/\$([^$]+)\$/g, (m, inner)=>{
    let x=inner;
    x=x.replace(/\\times/g,'×').replace(/\\div/g,'÷').replace(/\\pm/g,'±').replace(/\\cdot/g,'·')
       .replace(/\\Rightarrow/g,'⇒').replace(/\\iff/g,'⇔').replace(/\\ne/g,'≠')
       .replace(/\\le/g,'≤').replace(/\\ge/g,'≥').replace(/\\pi/g,'π')
       .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g,'($1/$2)')
       .replace(/\\sqrt\{([^}]*)\}/g,'√($1)')
       .replace(/\\text\{([^}]*)\}/g,'$1')
       .replace(/\\alpha/g,'α').replace(/\\beta/g,'β').replace(/\\Sigma/g,'Σ').replace(/\\Delta/g,'Δ')
       .replace(/\\circ/g,'°').replace(/\\%\{?\}?/g,'%')
       .replace(/\\left|\\right/g,'').replace(/\\([{}])/g,'$1').replace(/\\,/g,' ');
    return x;
  });
}
function inline(s, base){
  let out = texReadable(s);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  out = out.replace(/\*([^*]+)\*/g, '<i>$1</i>');
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m,text,target)=>{
    const href = resolveLink(base, target);
    const ext = /^https?:\/\//.test(href);
    return `<a href="${href}"${ext?' target="_blank" rel="noopener"':''}>${text}</a>`;
  });
  return out;
}
function resolveLink(base, target){
  if(/^(https?:|mailto:|tel:|#)/.test(target)) return target;
  const clean = target.split('#')[0];
  if(!clean) return target;
  const dir = base.includes('/') ? base.slice(0, base.lastIndexOf('/')) : '';
  const raw = (dir ? dir+'/'+clean : clean).split('/');
  const parts=[];
  for(const seg of raw){
    if(seg==='.'||seg==='') continue;
    if(seg==='..') parts.pop(); else parts.push(seg);
  }
  const path = parts.join('/');
  if(/\.md$/i.test(path)) return '#/doc/'+encodeURIComponent(path);
  return '../'+path;
}
function splitCells(line){
  const cells=[]; let cur='';
  const body = /^\|/.test(line) && /\|$/.test(line) ? line.slice(1,-1) : line;
  for(let i=0;i<body.length;i++){
    if(body[i]==='\\' && body[i+1]==='|'){ cur+='|'; i++; continue; }
    if(body[i]==='|'){ cells.push(cur.trim()); cur=''; continue; }
    cur+=body[i];
  }
  cells.push(cur.trim());
  return cells;
}
function mdToHtml(src, base){
  src = (src||'').replace(/\r\n?/g,'\n');
  const fences=[];
  src = src.replace(/```[\w-]*\n([\s\S]*?)```/g, (m,code)=>{
    fences.push('<pre><code>'+esc(code)+'</code></pre>');
    return '\u0000FENCE'+(fences.length-1)+'\u0000';
  });
  const lines=src.split('\n');
  const out=[]; let i=0; let para=[];
  const flush=()=>{ if(para.length){ out.push('<p>'+para.map(l=>inline(l,base)).join('<br>')+'</p>'); para=[]; } };
  while(i<lines.length){
    const line=lines[i]; const t=line.trim();
    if(/\u0000FENCE\d+\u0000/.test(t)){ flush(); out.push(t); i++; continue; }
    if(!t){ flush(); i++; continue; }
    let m;
    if((m=t.match(/^(#{1,6})\s+(.*)$/))){ flush(); const n=m[1].length; out.push(`<h${n}>${inline(m[2],base)}</h${n}>`); i++; continue; }
    if(/^---+$/.test(t)){ flush(); out.push('<hr>'); i++; continue; }
    if(/^\|.*\|$/.test(t) && i+1<lines.length && /^\|[\s:\-|]+\|$/.test(lines[i+1].trim())){
      flush();
      const head=splitCells(t); i+=2;
      let html='<table><thead><tr>'+head.map(c=>'<th>'+inline(c,base)+'</th>').join('')+'</tr></thead><tbody>';
      while(i<lines.length && /^\|.*\|$/.test(lines[i].trim())){
        const cells=splitCells(lines[i].trim());
        html+='<tr>'+cells.map(c=>'<td>'+inline(c,base)+'</td>').join('')+'</tr>'; i++;
      }
      html+='</tbody></table>'; out.push(html); continue;
    }
    if(/^>\s?/.test(t)){ flush(); out.push('<div class="quote">'+inline(t.replace(/^>\s?/,''),base)+'</div>'); i++; continue; }
    if(/^\s*[-*]\s+/.test(line)){
      flush(); let html='<ul>';
      while(i<lines.length && /^\s*[-*]\s+/.test(lines[i])){
        html+='<li>'+inline(lines[i].replace(/^\s*[-*]\s+/,''),base)+'</li>'; i++;
      }
      out.push(html+'</ul>'); continue;
    }
    if(/^\s*\d+\.\s+/.test(line)){
      flush(); let html='<ol>';
      while(i<lines.length && /^\s*\d+\.\s+/.test(lines[i])){
        html+='<li>'+inline(lines[i].replace(/^\s*\d+\.\s+/,''),base)+'</li>'; i++;
      }
      out.push(html+'</ol>'); continue;
    }
    if(/^<details|^<\/details|^<summary|^<\/summary|^<br/i.test(t)){ flush(); out.push(t); i++; continue; }
    para.push(line); i++;
  }
  flush();
  return out.join('\n').replace(/\u0000FENCE(\d+)\u0000/g,(m,k)=>fences[+k]);
}

/* ---------------- router ---------------- */
const view = document.getElementById('view');
function navigate(hash){ location.hash = hash; }
function currentRoute(){
  const h = location.hash || '#/';
  return decodeURI(h.replace(/^#\/?/,''));
}
function route(){
  stopTimer();
  const raw = location.hash || '#/';
  const r = raw.replace(/^#/, '');
  const nav = r.split('/')[1] || '';
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active', b.dataset.route==='#/'+nav || (nav===''&&b.dataset.route==='#/')));
  if(r==='/'||r==='') return renderDashboard();
  if(r.startsWith('/material')) return renderMaterial(r.startsWith('/material/')?decodeURIComponent(r.slice(10)):'');
  if(r.startsWith('/mocks')) return renderMocks();
  if(r.startsWith('/mock/')) return renderMockDetail(r.split('/')[2]);
  if(r.startsWith('/practice')) return renderPractice();
  if(r.startsWith('/pyq')) return renderPYQ();
  if(r.startsWith('/revision')) return renderRevision();
  if(r.startsWith('/planner')) return renderPlanner();
  if(r.startsWith('/resources')) return renderResources();
  if(r.startsWith('/doc/')) return renderDoc(decodeURIComponent(r.slice(5)));
  if(r.startsWith('/search/')) return renderSearch(decodeURIComponent(r.slice(8)));
  if(r.startsWith('/quiz')) return renderQuiz();
  if(r.startsWith('/result')) return renderResult();
  renderDashboard();
}
window.addEventListener('hashchange', route);

/* ---------------- views ---------------- */
function renderDashboard(){
  const attempts = prog.attempts||[];
  const seenCount = Object.keys(prog.seen||{}).length;
  const last = attempts[attempts.length-1];
  view.innerHTML = `
    <div class="hero">
      <div class="eyebrow">Your offline command centre</div>
      <h1>SNAP 2026 Exam Portal</h1>
      <p>Everything you built in this workspace, in one place: 20 full mocks, 650 original practice questions, provenance-aware PYQs, revision notes and a realistic 14-day plan.</p>
      <div class="chips"><span class="chip">📅 ${daysLeft()}</span><span class="chip">60 Q · 60 marks · 60 min</span><span class="chip">4 sections incl. Ethics</span></div>
    </div>
    <div class="alert"><b>Heads up:</b> SNAP 2026 officially includes a fourth section — <b>Ethics, Morality and Values (10 questions)</b>. Older three-section material is out of date. <a href="#/doc/00_Exam_Overview/SNAP_Exam_Pattern.md">Read the official pattern →</a></div>
    <div class="grid cols-4" style="margin-bottom:22px">
      <div class="stat"><b>20</b><span>Full-length mocks</span></div>
      <div class="stat"><b>${BANK.length.toLocaleString()}</b><span>Original questions</span></div>
      <div class="stat"><b>59</b><span>Detailed topic notes</span></div>
      <div class="stat"><b>${attempts.length}</b><span>Quizzes taken by you</span></div>
    </div>
    <h2>Jump in</h2>
    <div class="grid cols-3">
      ${card('📖','Study Material','Browse every study note by subject folder — Quant, LR, English, Ethics and more.','#/material','Browse notes')}
      ${card('📝','Mock Tests','20 full 60-question papers with keys, solutions and analysis.','#/mocks','Open mocks')}
      ${card('🧠','Practice Bank','Browse 650 practice questions by section, topic and difficulty, or start a timed set.','#/practice','Browse questions')}
      ${card('🗂️','Previous Year Qs','Provenance-first PYQ framework. No fabricated papers — see the honest status.','#/pyq','Inspect PYQs')}
      ${card('⚡','Revision','Formula sheets, vocabulary and 15-minute daily revision plans.','#/revision','Revise now')}
      ${card('📅','Study Planner','14-day roadmap to Test 1, three-attempt calendar and trackers.','#/planner','Open planner')}
      ${card('📚','Resources','Official sources, books, free resources and the full citation log.','#/resources','View resources')}
    </div>
    <h2>Your progress</h2>
    <div class="grid cols-2">
      <div class="card"><h3>Questions covered</h3><p>${seenCount} of ${BANK.length} questions seen in this browser.</p>
        <div style="background:var(--bg);border-radius:20px;height:8px;overflow:hidden"><div style="height:100%;width:${Math.min(100,Math.round(seenCount/Math.max(1,BANK.length)*100))}%;background:var(--brand)"></div></div>
      </div>
      <div class="card"><h3>Last attempt</h3><p>${last? `${esc(last.label)} — ${esc(last.score)} / ${esc(last.total)} on ${esc(last.date)}`:'No quiz attempt recorded yet. Start with Mock 01 or a 20-question practice set.'}</p>
        <div class="btn-row"><button class="btn small" data-go="#/mocks">Take a mock</button><button class="btn small ghost" data-go="#/practice">Quick practice</button></div>
      </div>
    </div>`;
  bindGo();
}
function card(icon,title,text,href,cta){
  return `<div class="card"><span class="card-icon">${icon}</span><h3>${title}</h3><p>${text}</p><a class="btn secondary small" href="${href}">${cta} →</a></div>`;
}
function bindGo(){
  view.querySelectorAll('[data-go]').forEach(el=>el.addEventListener('click',()=>navigate(el.dataset.go)));
}

/* ---------------- study material browser ---------------- */
const FOLDER_INFO = {
  '00_Exam_Overview':['🧭','Official pattern, syllabus, marking scheme, dates and strategy.'],
  '01_Quantitative_Aptitude':['🔢','Arithmetic, algebra, geometry, number system, modern maths and DI notes.'],
  '02_Analytical_and_Logical_Reasoning':['🧩','Arrangements, relations, coding, syllogisms, puzzles and deductions.'],
  '03_English_and_Verbal_Ability':['✍️','Grammar, vocabulary, RC, para jumbles, idioms and verbal reasoning.'],
  '04_Previous_Year_Questions':['🗂️','Provenance framework, PYQ analysis and year-wise source pointers.'],
  '05_Practice_Question_Banks':['🧠','Original question bank files, grouped by section.'],
  '06_Mock_Tests':['📝','Full-length mock papers, answer keys, solutions and analysis sheets.'],
  '07_Revision':['⚡','Quick-revision sheets for daily, weekly and final-day study.'],
  '08_Study_Planner':['📅','Study plan, checklists, progress reviews and CSV trackers.'],
  '09_Resources':['📚','Official sources, books, free resources and citation log.'],
  '10_Ethics_Morality_and_Values':['⚖️','New official 2026 section: principles, business ethics and scenarios.'],
  'Exam_Portal':['🌐','This website. Created after the original build; excluded from the library.']
};
function folderIcon(name){ return (FOLDER_INFO[name]||['📁'])[0]; }
function folderDesc(name){ return (FOLDER_INFO[name]||['📁','Study notes and reference documents.'])[1]; }
function docCount(prefix){ return Object.keys(DOCS).filter(p=>p.startsWith(prefix+'/')).length; }
function docType(path){
  const t=DOCS[path]||'';
  if(/## 1\. Concept/.test(t)) return ['Topic note','official'];
  if(/Answer Key/.test(path)) return ['Answer key',''];
  if(/Solutions/.test(path)) return ['Solutions',''];
  if(/Question_Paper/.test(path)) return ['Question paper',''];
  if(/Revision|Quick Revision|Formula_Sheet|Vocabulary_Quick/.test(path)) return ['Revision',''];
  if(/Tracker|\.csv/.test(path)) return ['Tracker',''];
  if(/README/.test(path)) return ['Guide',''];
  return ['Document',''];
}
function treeAt(prefix){
  const folders=new Set(), files=[];
  for(const p of Object.keys(DOCS).sort()){
    if(prefix){ if(!p.startsWith(prefix+'/')) continue; }
    const rest = prefix ? p.slice(prefix.length+1) : p;
    const parts=rest.split('/');
    if(parts.length===1) files.push(p); else folders.add(parts[0]);
  }
  return {folders:[...folders].sort(), files};
}
function renderMaterial(prefix){
  prefix = prefix||'';
  const isRoot=!prefix;
  const {folders,files}=treeAt(prefix);
  const parts = prefix ? prefix.split('/') : [];
  const crumb = `<div class="crumb"><a href="#/material">Study Material</a>${parts.map((p,i)=>' / '+(i===parts.length-1?esc(p):`<a href="#/material/${encodeURIComponent(parts.slice(0,i+1).join('/'))}">${esc(p)}</a>`)).join('')}</div>`;
  const folderCards = folders.map(name=>{
    const full = prefix?prefix+'/'+name:name;
    return `<a class="card folder-card" data-mat-name="${esc(name)}" href="#/material/${encodeURIComponent(full)}" style="display:block">
      <span class="card-icon">${folderIcon(name)}</span><h3>${esc(name)}</h3>
      <p>${esc(folderDesc(name))}</p><span class="badge">${docCount(full)} documents →</span>
    </a>`;
  }).join('');
  const fileRows = files.map(p=>{
    const name=p.split('/').pop(); const [type,cls]=docType(p);
    return `<div class="file-row" data-mat-name="${esc(name+' '+p)}" data-open="${encodeURIComponent(p)}" tabindex="0" role="button" title="Open ${esc(name)}">
      <span style="font-size:17px">📄</span>
      <div style="flex:1;min-width:0"><div class="f-name">${esc(name)}</div><div class="f-path">${esc(p.replace(/\//g,' / '))}</div></div>
      <span class="badge ${cls}">${type}</span>
      <a class="btn small secondary" href="#/doc/${encodeURIComponent(p)}">Open →</a>
    </div>`;
  }).join('');
  view.innerHTML=`<div class="eyebrow">Workspace library</div>
    <h1>${isRoot?'Study Material':esc(parts[parts.length-1])}</h1>
    <p class="subtitle">${isRoot?'Every note and document in this workspace, organised by folder. Open any file in the built-in reader.':esc(folderDesc(parts[parts.length-1]))}</p>
    ${crumb}
    <div class="filters"><input id="matSearch" placeholder="Filter folders and files in this view…"></div>
    ${!isRoot?`<p style="font-size:12px;margin-top:0"><a href="#/material">← All folders</a></p>`:''}
    ${folders.length?`<h2>Folders (${folders.length})</h2><div class="grid cols-3">${folderCards}</div>`:''}
    ${files.length?`<h2>Documents (${files.length})</h2>${fileRows}`:''}
    ${!folders.length&&!files.length?'<div class="empty">Nothing here yet.</div>':''}`;
  const s=document.getElementById('matSearch');
  s.addEventListener('input',e=>{
    const q=e.target.value.toLowerCase();
    view.querySelectorAll('[data-mat-name]').forEach(el=>{
      el.style.display = el.dataset.matName.toLowerCase().includes(q)?'':'none';
    });
  });
  view.querySelectorAll('[data-open]').forEach(row=>{
    const open=()=>navigate('#/doc/'+row.dataset.open);
    row.addEventListener('click',open);
    row.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){ e.preventDefault(); open(); }
    });
  });
}

function renderMocks(){
  const APTI_MOCKS=[
    {mock:25, title:'SNAP 2024 (60Q)', meta:'Verified PYQs · Apti4All · full paper', url:'https://www.apti4all.com/cat-mba/previous-year-papers/snap/snap-2024'},
    {mock:26, title:'SNAP 2022 (60Q)', meta:'Verified PYQs · Apti4All · full paper', url:'https://www.apti4all.com/cat-mba/previous-year-papers/snap/snap-2022'},
    {mock:27, title:'SNAP 2023 · 10 Dec Slot 1 (31Q)', meta:'Verified PYQs · Apti4All · memory based', url:'https://www.apti4all.com/cat-mba/previous-year-papers/snap/snap-2023-10th-dec-slot-1-memory-based'},
    {mock:28, title:'SNAP 2023 · 10 Dec Slot 2 (18Q)', meta:'Verified PYQs · Apti4All · memory based', url:'https://www.apti4all.com/cat-mba/previous-year-papers/snap/snap-2023'},
    {mock:29, title:'SNAP 2023 · 17 Dec (15Q)', meta:'Verified PYQs · Apti4All · memory based', url:'https://www.apti4all.com/cat-mba/previous-year-papers/snap/snap-2023'}
  ];
  const aptiCards=APTI_MOCKS.map(p=>{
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
      <a class="btn small ghost" href="${p.url}" target="_blank" rel="noopener">Source ↗</a>
    </div>
  </div>`;}).join('');
  const PYQ_PDFS=[
    {mock:21, title:'SNAP 2022 paper', meta:'Cracku · older 3-section pattern · third-party, unverified', file:'snap-2022-question-paper-by-cracku.pdf'},
    {mock:22, title:'SNAP 2023 paper', meta:'Cracku · older 3-section pattern · third-party, unverified', file:'snap-2023-question-paper-by-cracku.pdf'},
    {mock:23, title:'SNAP 2024 paper', meta:'Cracku · older 3-section pattern · third-party, unverified', file:'snap-2024-question-paper-by-cracku.pdf'},
    {mock:24, title:'SIBM Pune mock',  meta:'SIBM Pune · mock paper, not a PYQ · unverified', file:'snap-mock-test-by-sibm-pune.pdf'}
  ];
  const pyqCards=PYQ_PDFS.map(p=>{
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
      <a class="btn small ghost" href="../06_Mock_Tests/PYQ_PDFs/${encodeURIComponent(p.file)}" target="_blank" rel="noopener">Source PDF ↗</a>
    </div>
  </div>`;}).join('');
  const ATTACHED_PDFS=[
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
  const cards=[];
  for(let i=1;i<=20;i++){
    const n=String(i).padStart(2,'0');
    const base=`06_Mock_Tests/Mock_${n}/`;
    const done=(prog.attempts||[]).some(a=>a.label===`Mock ${n}`);
    cards.push(`<div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center"><h3>Mock ${n}</h3>${done?'<span class="badge official">Attempted</span>':''}</div>
      <p>60 questions · 60 marks · balanced difficulty · ${i<=3?'gentler':i<=7?'moderate':'tougher'} paper</p>
      <div class="btn-row">
        <button class="btn small" data-quiz="${i}">▶ Take timed quiz</button>
        <a class="btn small ghost" href="#/doc/${encodeURIComponent(base+'Question_Paper.md')}">Question paper</a>
        <a class="btn small ghost" href="#/doc/${encodeURIComponent(base+'Answer_Key.md')}">Answer key</a>
        <a class="btn small ghost" href="#/doc/${encodeURIComponent(base+'Detailed_Solutions.md')}">Solutions</a>
        <a class="btn small ghost" href="#/doc/${encodeURIComponent(base+'Performance_Analysis.md')}">Analysis sheet</a>
      </div>
    </div>`);
  }
  view.innerHTML=`<div class="eyebrow">Full-length tests</div><h1>Mock Tests</h1>
    <h2>Verified PYQs → timed mocks <span class="badge pyqs">PYQS</span></h2>
    <p class="subtitle">184 SNAP questions from 2024, 2022 and 2023, imported from the <a href="https://www.apti4all.com/cat-mba/previous-year-papers/snap" target="_blank" rel="noopener">Apti4All archive</a> with answer keys. The 2023 papers are marked memory-based by the source.</p>
    <div class="grid cols-2">${aptiCards}</div>
    <h2>PDF-based mocks (third-party) <span class="badge pyqs">PYQS</span></h2>
    <p class="subtitle">The four PDFs you added are now 60-minute mocks with answer keys and solutions. They are third-party / unverified — <b>not</b> official SIU papers — and follow the older three-section pattern. Image-based questions are marked in the paper and excluded from the timed set.</p>
    <div class="grid cols-2">${pyqCards}</div>
    <h2>PDF-based PYQ mocks from the attached papers (30–37)</h2>
    <p class="subtitle">The 8 PDFs you added on 30 Nov 2026 are now labelled PYQ mocks. They are third-party / memory-based and <b>not</b> official SIU papers; questions without printed options are shown in the paper but excluded from the timed quiz. The source PDFs stay on the Desktop.</p>
    <div class="grid cols-2">${attachedCards}</div>
    <h2>Original SNAP 2026 mocks (20)</h2>
    <p class="subtitle">Each mock matches the official SNAP 2026 pattern. Take it in one 60-minute sitting — do not open the answer key first.</p>
    <div class="alert">The <b>Take timed quiz</b> button runs the questions inside this portal with a 60-minute timer and −0.25 negative marking. Use the document links to read or print the paper.</div>
    <div class="grid cols-2">${cards.join('')}</div>`;
  view.querySelectorAll('[data-quiz]').forEach(b=>b.addEventListener('click',()=>{
    const n=b.dataset.quiz;
    startQuiz(MOCKS[n]||[], 'Mock '+n, 60);
  }));
}
function renderMockDetail(n){
  if(!MOCKS[n]) return view.innerHTML='<div class="empty">Mock not found.</div>';
  const base=`06_Mock_Tests/Mock_${String(n).padStart(2,'0')}/`;
  view.innerHTML=`<div class="eyebrow">Mock ${n}</div><h1>Mock ${n} — resources</h1>
   <div class="grid cols-2">
    ${card('📄','Question paper','The full 60-question paper as stored in your workspace.','#/doc/'+encodeURIComponent(base+'Question_Paper.md'),'Read paper')}
    ${card('🔑','Answer key','Letter answers only — check after finishing.','#/doc/'+encodeURIComponent(base+'Answer_Key.md'),'Read key')}
    ${card('💡','Detailed solutions','Step-by-step explanation for all 60 questions.','#/doc/'+encodeURIComponent(base+'Detailed_Solutions.md'),'Read solutions')}
    ${card('📊','Performance analysis','Fill-in template: accuracy, time, error tags and action plan.','#/doc/'+encodeURIComponent(base+'Performance_Analysis.md'),'Open template')}
   </div>
   <p style="margin-top:18px"><button class="btn" id="startMock">▶ Start 60-minute timed quiz</button></p>`;
  document.getElementById('startMock').addEventListener('click',()=>startQuiz(MOCKS[n],'Mock '+n,60));
}

/* ---------------- practice ---------------- */
let pf = {section:'All', topic:'All', difficulty:'All', q:''};
let shown = 30;
const expanded = new Set();
function filteredQuestions(){
  return BANK.filter(q=>{
    if(pf.section!=='All' && q.section!==pf.section) return false;
    if(pf.topic!=='All' && q.topic!==pf.topic) return false;
    if(pf.difficulty!=='All' && q.difficulty!==pf.difficulty) return false;
    if(pf.q && !(q.stem+' '+q.topic).toLowerCase().includes(pf.q.toLowerCase())) return false;
    return true;
  });
}
function renderPractice(){
  const sections=['All',...Object.keys(SECTION_LABEL)];
  const topics=['All',...Array.from(new Set(BANK.filter(q=>pf.section==='All'||q.section===pf.section).map(q=>q.topic))).sort()];
  if(!topics.includes(pf.topic)) pf.topic='All';
  const list=filteredQuestions();
  view.innerHTML=`<div class="eyebrow">Original question bank</div><h1>Practice Bank</h1>
   <p class="subtitle">${BANK.length.toLocaleString()} questions with verified answers, explanations and shortcuts. Filter, browse, or start a timed set.</p>
   <div class="filters">
     <select id="fSection">${sections.map(s=>`<option ${pf.section===s?'selected':''} value="${s}">${s==='All'?'All sections':SECTION_LABEL[s]||s}</option>`).join('')}</select>
     <select id="fTopic">${topics.map(t=>`<option ${pf.topic===t?'selected':''} value="${esc(t)}">${t==='All'?'All topics':esc(t)}</option>`).join('')}</select>
     <select id="fDiff">${['All','Easy','Moderate','Difficult'].map(d=>`<option ${pf.difficulty===d?'selected':''}>${d}</option>`).join('')}</select>
     <input id="fText" placeholder="Search within questions…" value="${esc(pf.q)}">
     <button class="btn small" id="startSet">▶ Start 20-Q timed set</button>
   </div>
   <p style="color:var(--muted);font-size:13px">Showing <b>${Math.min(shown,list.length)}</b> of <b>${list.length}</b> matching questions</p>
   <div id="qlist">${list.slice(0,shown).map(qItem).join('') || '<div class="empty">No questions match these filters.</div>'}</div>
   ${shown<list.length?`<button class="btn secondary" id="loadMore" style="margin-top:8px">Load 30 more</button>`:''}`;
  const bind=(id,key)=>document.getElementById(id).addEventListener('change',e=>{pf[key]=e.target.value; if(key==='section')pf.topic='All'; shown=30; renderPractice();});
  bind('fSection','section'); bind('fTopic','topic'); bind('fDiff','difficulty');
  document.getElementById('fText').addEventListener('input',e=>{pf.q=e.target.value; shown=30; clearTimeout(window._ft); window._ft=setTimeout(renderPractice,250);});
  document.getElementById('startSet').addEventListener('click',()=>{
    const ids=list.map(q=>q.id);
    if(ids.length<2) return toast('Need at least 2 matching questions.');
    const pool=ids.slice(); for(let k=pool.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[pool[k],pool[j]]=[pool[j],pool[k]];}
    startQuiz(pool.slice(0,Math.min(20,pool.length)),'Practice set · '+Math.min(20,pool.length)+' Q',Math.min(20,pool.length));
  });
  const more=document.getElementById('loadMore'); if(more) more.addEventListener('click',()=>{shown+=30;renderPractice();});
  bindQuestionItems();
}
function qItem(q){
  const open=expanded.has(q.id);
  const seen=prog.seen&&prog.seen[q.id];
  return `<div class="q-item" data-id="${q.id}">
    <div class="q-meta"><span class="q-id">${q.id}</span><span>${esc(q.topic)}</span>${badge(q.difficulty)}<span>~${q.time}s</span>${seen?'<span class="badge official">seen</span>':''}</div>
    <div class="q-stem">${esc(q.stem)}</div>
    <ul class="opts">${q.options.map((o,k)=>`<li>${esc(o)}</li>`).join('')}</ul>
    <div class="btn-row" style="margin-top:10px"><button class="btn small secondary" data-answer="${q.id}">${open?'Hide answer':'Show answer'}</button></div>
    ${open?`<div class="answer-box"><b>Answer (${q.options[q.answer].charAt(1)})</b> — ${esc(q.explanation)}${q.shortcut?`<div class="shortcut">Shortcut: ${esc(q.shortcut)}</div>`:''}</div>`:''}
  </div>`;
}
function bindQuestionItems(){
  view.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{
    const id=b.dataset.answer;
    if(expanded.has(id)) expanded.delete(id); else { expanded.add(id); prog.seen[id]=true; saveProgress(); }
    renderPractice();
  }));
}

/* ---------------- PYQ / revision / planner / resources ---------------- */
function docCard(icon,title,path,desc){
  return `<div class="card"><span class="card-icon">${icon}</span><h3>${title}</h3><p>${desc}</p><a class="btn secondary small" href="#/doc/${encodeURIComponent(path)}">Open document →</a></div>`;
}
function renderPYQ(){
  const years=[2025,2024,2023,2022,2021];
  view.innerHTML=`<div class="eyebrow">Provenance first</div><h1>Previous Year Questions</h1>
   <div class="alert"><b>Verified official PYQs in this workspace: 0.</b> No downloadable official paper could be verified during the build. Nothing has been fabricated and labelled as a real SNAP question. This folder is a ready-to-use intake system.</div>
   <h2>Repository documents</h2>
   <div class="grid cols-2">
     ${docCard('📘','PYQ repository rules','04_Previous_Year_Questions/README.md','Labels, admission rules and copyright guidance.')}
     ${docCard('📈','PYQ analysis','04_Previous_Year_Questions/PYQ_Analysis.md','Evidence-aware trends — no invented statistics.')}
     ${docCard('✅','Verified intake template','04_Previous_Year_Questions/Verified_PYQs/README.md','The exact fields every admitted question needs.')}
     ${docCard('🔬','Reconstructed / unverified','04_Previous_Year_Questions/Reconstructed_and_Unverified/README.md','Why this folder is deliberately empty.')}
     ${docCard('🗂️','Topic-wise filing','04_Previous_Year_Questions/Topic_Wise_PYQs/README.md','Taxonomy and index format for future questions.')}
     ${docCard('🔗','Source & citation log','09_Resources/Source_and_Citation_Log.md','Every official source with access date and reliability.')}
   </div>
   <h2>Year-wise status</h2>
   <div class="card"><table style="width:100%;border-collapse:collapse"><thead><tr><th>Year</th><th>Verified questions</th><th>Status</th><th>File</th></tr></thead><tbody>
   ${years.map(y=>`<tr><td>${y}</td><td>0</td><td><span class="badge unverified">Paper not verified</span></td><td><a href="#/doc/${encodeURIComponent('04_Previous_Year_Questions/'+y+'/README.md')}">Open</a></td></tr>`).join('')}
   </tbody></table></div>`;
}
function renderRevision(){
  view.innerHTML=`<div class="eyebrow">15–30 minute refreshers</div><h1>Revision</h1>
   <p class="subtitle">Built for spaced repetition. Open one document, read it aloud, close it, then recall from memory.</p>
   <div class="grid cols-3">
    ${docCard('📆','Daily revision','07_Revision/Daily_Revision.md','The non-negotiable 15-minute morning block.')}
    ${docCard('📊','Weekly revision','07_Revision/Weekly_Revision.md','Error re-solves, topic audit and mini-mock.')}
    ${docCard('⚡','Final 30 days','07_Revision/Last_30_Days.md','General framework for longer runways.')}
    ${docCard('🔥','Final 7 days','07_Revision/Last_7_Days.md','The actual 1–7 Dec sprint and attempt calendar.')}
    ${docCard('∑','Formula quick revision','07_Revision/Formula_Quick_Revision.md','All high-yield formulas in 15 minutes.')}
    ${docCard('🔤','Vocabulary quick revision','07_Revision/Vocabulary_Quick_Revision.md','Roots, synonyms, antonyms, confused words, idioms.')}
    ${docCard('📐','Quant formula sheet','01_Quantitative_Aptitude/Formula_Sheet.md','Complete formula reference.')}
    ${docCard('🧩','LR revision map','02_Analytical_and_Logical_Reasoning/LR_Revision.md','One-line methods for all reasoning topics.')}
    ${docCard('✍️','English revision map','03_English_and_Verbal_Ability/English_Revision.md','Grammar, RC and vocabulary recall.')}
   </div>`;
}
function renderPlanner(){
  view.innerHTML=`<div class="eyebrow">Real dates, real plan</div><h1>Study Planner</h1>
   <p class="subtitle">Registration closed 25 Nov 2026 — this is a 14-day sprint to Test 1, followed by two more attempts.</p>
   <div class="grid cols-3">
    ${docCard('🗺️','Master study plan','08_Study_Planner/Master_Study_Plan.md','Day-by-day 1–14 Dec, mock and PYQ schedule.')}
    ${docCard('✅','Preparation checklist','08_Study_Planner/Preparation_Checklist.md','Tick a topic only after solving unfamiliar questions.')}
    ${docCard('📅','Weekly progress','08_Study_Planner/Weekly_Progress.md','Week 1, Week 2 and inter-attempt reviews.')}
    ${docCard('📈','Mock score tracker','06_Mock_Tests/Mock_Score_Tracker.csv','CSV — open with Excel / Numbers.')}
    ${docCard('📝','Daily study tracker','08_Study_Planner/Daily_Study_Tracker.csv','CSV — date, topic, time, attempts, accuracy.')}
    ${docCard('🎯','Weak-area tracker','08_Study_Planner/Weak_Areas_Tracker.csv','CSV — tag concept, silly, time or guess errors.')}
    ${docCard('📄','Mock analysis method','06_Mock_Tests/Mock_Analysis_Template.md','The six-step analyse-and-fix routine.')}
   </div>`;
}
function renderResources(){
  view.innerHTML=`<div class="eyebrow">Verified sources</div><h1>Resources</h1>
   <div class="grid cols-2">
    ${docCard('🏛️','Official sources','09_Resources/Official_Sources.md','snaptest.org pages, bulletin PDF and contact details.')}
    ${docCard('📚','Recommended books','09_Resources/Recommended_Books.md','Use selectively with only 14 days left.')}
    ${docCard('🌐','Free online resources','09_Resources/Free_Online_Resources.md','Concept videos, grammar drills and cautions.')}
    ${docCard('🔖','Citation log','09_Resources/Source_and_Citation_Log.md','Source, URL, reliability and official status.')}
    ${docCard('📋','Official exam pattern','00_Exam_Overview/SNAP_Exam_Pattern.md','The verified 2026 structure and rules.')}
    ${docCard('📑','Official syllabus caveats','00_Exam_Overview/SNAP_Syllabus.md','What is official vs inferred, with priorities.')}
   </div>`;
}

/* ---------------- document reader ---------------- */
function renderDoc(path){
  if(!DOCS[path]){
    view.innerHTML=`<div class="empty">Document not found: ${esc(path)}<br><a href="#/">Back to dashboard</a></div>`; return;
  }
  const groups={};
  Object.keys(DOCS).sort().forEach(p=>{
    const g=p.split('/')[0]||'(root)'; (groups[g]=groups[g]||[]).push(p);
  });
  const options=Object.keys(groups).sort().map(g=>`<optgroup label="${esc(g)}">${groups[g].map(p=>`<option value="${esc(p)}" ${p===path?'selected':''}>${esc(p)}</option>`).join('')}</optgroup>`).join('');
  view.innerHTML=`<div class="doc-toolbar">
      <button class="btn ghost small" id="backBtn">← Back</button>
      <select class="doc-select" id="docSelect">${options}</select>
      <a class="btn secondary small" href="../${esc(path)}" download>Open file</a>
    </div>
    <div class="crumb">${esc(sectionPath(path))} / ${esc(path.split('/').pop())}</div>
    <article class="reader">${mdToHtml(DOCS[path], path)}</article>`;
  document.getElementById('backBtn').addEventListener('click',()=>history.length>1?history.back():navigate('#/'));
  document.getElementById('docSelect').addEventListener('change',e=>navigate('#/doc/'+encodeURIComponent(e.target.value)));
}

/* ---------------- search ---------------- */
function renderSearch(q){
  if(!q){ view.innerHTML='<div class="empty">Type something in the search box above.</div>'; return; }
  const needle=q.toLowerCase();
  const docs=Object.keys(DOCS).filter(p=>p.toLowerCase().includes(needle)||DOCS[p].toLowerCase().includes(needle)).slice(0,25);
  const qs=BANK.filter(x=>(x.stem+' '+x.topic).toLowerCase().includes(needle)).slice(0,25);
  const hl=(s)=>esc(s).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'ig'),m=>'<mark>'+m+'</mark>');
  view.innerHTML=`<div class="eyebrow">Search results</div><h1>“${esc(q)}”</h1>
    <h2>Study notes (${docs.length})</h2>
    ${docs.map(p=>{const idx=DOCS[p].toLowerCase().indexOf(needle); const sn=DOCS[p].slice(Math.max(0,idx-70),idx+140).replace(/\n/g,' ');
      return `<div class="result"><a href="#/doc/${encodeURIComponent(p)}"><b>${hl(p)}</b></a><div class="path">${hl(sn)}…</div></div>`;}).join('')||'<div class="empty">No notes matched.</div>'}
    <h2>Questions (${qs.length})</h2>
    ${qs.map(x=>`<div class="result"><a href="#/practice"><span class="q-id">${x.id}</span> ${hl(x.stem.slice(0,180))}…</a><div class="path">${esc(x.topic)} · ${esc(x.difficulty)}</div></div>`).join('')||'<div class="empty">No questions matched.</div>'}`;
}

/* ---------------- quiz engine ---------------- */
let quiz=null, lastResult=null, timerHandle=null;
function stopTimer(){ if(timerHandle){ clearInterval(timerHandle); timerHandle=null; } }
function startQuiz(ids,label,minutes){
  if(!ids.length) return toast('No questions available.');
  stopTimer();
  quiz={ids:ids.slice(), label:label, index:0, answers:{}, flagged:{}, endAt:Date.now()+minutes*60000, remaining:minutes*60, started:Date.now()};
  prog.seen=prog.seen||{}; ids.forEach(id=>prog.seen[id]=true); saveProgress();
  navigate('#/quiz');
}
function tickTimer(){
  if(!quiz) return;
  quiz.remaining=Math.max(0,Math.round((quiz.endAt-Date.now())/1000));
  const el=document.getElementById('timer');
  if(el){ el.textContent=fmtTime(quiz.remaining); el.classList.toggle('danger', quiz.remaining<300); }
  if(quiz.remaining<=0){ stopTimer(); finishQuiz(true); }
}
function renderQuiz(){
  if(!quiz){ view.innerHTML='<div class="empty">No active quiz. <a href="#/mocks">Choose a mock</a> or <a href="#/practice">start a practice set</a>.</div>'; return; }
  const q=BY_ID.get(quiz.ids[quiz.index]);
  if(!q){ view.innerHTML='<div class="empty">Question unavailable.</div>'; return; }
  const n=quiz.ids.length, idx=quiz.index;
  const nav=quiz.ids.map((id,k)=>`<button class="${quiz.answers[id]!==undefined?'answered':''} ${quiz.flagged[id]?'flagged':''} ${k===idx?'current':''}" data-jump="${k}">${k+1}</button>`).join('');
  view.innerHTML=`<div class="eyebrow">Timed test · +1 / −0.25</div>
   <h1>${esc(quiz.label)}</h1>
   <div class="quiz-shell">
    <div class="quiz-card">
      <div class="quiz-head"><div><b>Question ${idx+1} of ${n}</b> · ${esc(q.topic)} ${badge(q.difficulty)}</div><div class="timer" id="timer">${fmtTime(quiz.remaining)}</div></div>
      <div class="qnav">${nav}</div>
      <div class="q-stem">${esc(q.stem)}</div>
      <div class="quiz-options">${q.options.map((o,k)=>`<button class="quiz-opt ${quiz.answers[q.id]===k?'selected':''}" data-opt="${k}">${esc(o)}</button>`).join('')}</div>
      <div class="btn-row">
        <button class="btn ghost small" id="prevQ" ${idx===0?'disabled':''}>← Previous</button>
        <button class="btn ghost small" id="flagQ">${quiz.flagged[q.id]?'⚑ Flag removed':'⚑ Flag for review'}</button>
        <button class="btn small" id="nextQ" ${idx===n-1?'disabled':''}>Next →</button>
        <button class="btn danger small" id="submitQ" style="margin-left:auto">Submit test</button>
      </div>
    </div>
    <aside class="quiz-side">
      <h4>At a glance</h4>
      <p><b>${Object.keys(quiz.answers).length}</b> answered · <b>${Object.values(quiz.flagged).filter(Boolean).length}</b> flagged</p>
      <p>Green = answered, amber = flagged. You may attempt sections in any order; this portal presents them in paper order.</p>
      <p><b>Marking:</b> +1 correct, −0.25 wrong, 0 blank. Never leave a blank — a blind guess has positive expected value.</p>
      <button class="btn danger small" id="submitSide">Submit &amp; see results</button>
    </aside>
   </div>`;
  view.querySelectorAll('[data-opt]').forEach(b=>b.addEventListener('click',()=>{
    quiz.answers[q.id]=+b.dataset.opt;
    prog.answers[q.id]=q.options[+b.dataset.opt].charAt(1); saveProgress(); renderQuiz();
  }));
  view.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click',()=>{quiz.index=+b.dataset.jump;renderQuiz();}));
  document.getElementById('prevQ').addEventListener('click',()=>{if(quiz.index>0){quiz.index--;renderQuiz();}});
  document.getElementById('nextQ').addEventListener('click',()=>{if(quiz.index<quiz.ids.length-1){quiz.index++;renderQuiz();}});
  document.getElementById('flagQ').addEventListener('click',()=>{quiz.flagged[q.id]=!quiz.flagged[q.id];renderQuiz();});
  document.getElementById('submitQ').addEventListener('click',()=>finishQuiz(false));
  document.getElementById('submitSide').addEventListener('click',()=>finishQuiz(false));
  stopTimer(); timerHandle=setInterval(tickTimer,1000);
}
function finishQuiz(auto){
  stopTimer(); if(!quiz) return;
  let correct=0,wrong=0,blank=0;
  const rows=[];
  quiz.ids.forEach(id=>{
    const q=BY_ID.get(id); if(!q) return;
    const a=quiz.answers[id];
    if(a===undefined){blank++; rows.push({q,a:null});}
    else if(a===q.answer){correct++; rows.push({q,a});}
    else {wrong++; rows.push({q,a});}
  });
  const score=correct-wrong*0.25;
  lastResult={label:quiz.label,date:new Date().toLocaleDateString('en-IN'),score:score.toFixed(2),total:quiz.ids.length,
    correct,wrong,blank,accuracy:correct+wrong?Math.round(correct/(correct+wrong)*100):0,rows,auto};
  prog.attempts=prog.attempts||[]; prog.attempts.push({label:lastResult.label,date:lastResult.date,score:lastResult.score,total:lastResult.total});
  saveProgress();
  quiz=null; navigate('#/result');
}
function renderResult(){
  if(!lastResult){ view.innerHTML='<div class="empty">No results yet.</div>'; return; }
  const r=lastResult;
  view.innerHTML=`<div class="eyebrow">${r.auto?'Time up — auto submitted':'Test submitted'}</div><h1>${esc(r.label)} — Results</h1>
   <div class="card">
    <div class="result-score">${r.score} <span style="font-size:16px;color:var(--muted)">/ ${r.total}</span></div>
    <div class="result-grid">
      <div class="stat"><b>${r.correct}</b><span>Correct (+1)</span></div>
      <div class="stat"><b>${r.wrong}</b><span>Wrong (−0.25)</span></div>
      <div class="stat"><b>${r.blank}</b><span>Unattempted</span></div>
      <div class="stat"><b>${r.accuracy}%</b><span>Accuracy</span></div>
    </div>
    <div class="btn-row"><button class="btn" id="again">Retake</button><button class="btn ghost" data-go="#/mocks">All mocks</button><button class="btn ghost" data-go="#/practice">Practice bank</button></div>
   </div>
   <h2>Review every question</h2>
   ${r.rows.map((row,k)=>{const q=row.q; const ok=row.a===q.answer;
     return `<div class="q-item"><div class="q-meta"><span class="q-id">Q${k+1} · ${q.id}</span><span>${esc(q.topic)}</span>${badge(q.difficulty)}<span class="badge ${ok?'official':'unverified'}">${row.a===null?'blank':ok?'correct':'wrong'}</span></div>
      <div class="q-stem">${esc(q.stem)}</div>
      <ul class="opts">${q.options.map((o,i)=>`<li class="${i===q.answer?'correct':(i===row.a?'wrong':'')}">${esc(o)}</li>`).join('')}</ul>
      <div class="answer-box"><b>Answer: ${esc(q.options[q.answer])}</b> — ${esc(q.explanation)}${q.shortcut?`<div class="shortcut">Shortcut: ${esc(q.shortcut)}</div>`:''}</div>
     </div>`;}).join('')}`;
  bindGo();
  document.getElementById('again').addEventListener('click',()=>{
    const label=r.label;
    if(label.startsWith('Mock ')){ const n=label.replace('Mock ',''); startQuiz(MOCKS[n]||[],label,60); }
    else startQuiz(r.rows.map(x=>x.q.id),label,Math.max(5,r.rows.length));
  });
}

/* ---------------- boot ---------------- */
document.getElementById('nav-material').textContent=String(Object.keys(DOCS).length);
document.getElementById('nav-mocks').textContent=String(Object.keys(MOCKS).length);
document.getElementById('nav-practice').textContent=BANK.length.toLocaleString();
document.getElementById('sideCountdown').textContent=daysLeft();
document.getElementById('examPill').textContent=daysLeft();
document.getElementById('menuBtn').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));
document.getElementById('themeBtn').addEventListener('click',()=>{
  prog.theme = prog.theme==='dark' ? 'light' : 'dark';
  saveProgress(); applyTheme();
});
document.querySelectorAll('.nav-item').forEach(b=>b.addEventListener('click',()=>{
  navigate(b.dataset.route);
  document.getElementById('sidebar').classList.remove('open');
}));
document.getElementById('searchForm').addEventListener('submit',e=>{
  e.preventDefault(); const v=document.getElementById('searchInput').value.trim();
  if(v) navigate('#/search/'+encodeURIComponent(v));
});
document.getElementById('exportProgress').addEventListener('click',exportProgress);
const importFile=document.getElementById('importFile');
document.getElementById('importProgress').addEventListener('click',()=>importFile.click());
importFile.addEventListener('change',()=>{
  const file=importFile.files && importFile.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=()=>{ try{ importProgress(JSON.parse(reader.result)); }catch(e){ toast(e.message||'Invalid progress file.'); } };
  reader.onerror=()=>toast('Could not read that file.');
  reader.readAsText(file);
  importFile.value='';
});
document.getElementById('resetProgress').addEventListener('click',()=>{
  if(!confirm('Clear all quiz attempts and question progress stored in this browser?')) return;
  prog={seen:{},answers:{},flagged:{},attempts:[]}; saveProgress(); applyTheme(); updateProgressNote(); toast('Progress reset.'); route();
});
applyTheme();
updateProgressNote();
route();
})();
