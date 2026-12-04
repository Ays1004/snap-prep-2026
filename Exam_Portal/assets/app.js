/* SNAP 2026 Exam Portal — offline SPA. Data lives in data/*.js loaded before this file. */
(function(){
'use strict';

const BANK = window.SNAP_BANK || [];
const MOCKS = window.SNAP_MOCKS || {};
const DOCS = window.SNAP_DOCS || {};
const META = window.SNAP_META || {};
const META_COUNTS = META.counts || {};
const MOCK_META = META.mocks || {};
const BY_ID = new Map(BANK.map(q => [q.id, q]));
const SECTION_LABEL = {
  Quant:'Quantitative Aptitude', LR:'Logical Reasoning',
  English:'General English', Ethics:'Ethics & Values'
};
const ATTEMPT_DATES = [
  {label:'Test 1', date:new Date('2026-12-13T09:00:00')},
  {label:'Test 2', date:new Date('2026-12-19T09:00:00')},
  {label:'Test 3', date:new Date('2026-12-26T09:00:00')}
];
const PKEY = 'snapPortal.v1';
const QKEY = 'snapPortal.activeQuiz.v1';
const SCHEMA_VERSION = 2;

const MOCK_GROUP_INFO = [
  {key:'time', title:'TIME mock tests', desc:'Imported from TIME (time4education.com) on 3 Dec 2026. Third-party mocks on the SNAP pattern; answers come from TIME solutions. Labelled TIME Mock Test.'},
  {key:'verified-pyq', title:'Verified PYQ sets — Apti4All', desc:'Real previous-year questions imported from the named Apti4All archive. The 2023 sets are memory-based. These follow the older three-section pattern — use them for practice, not as 2026 simulations.'},
  {key:'pdf', title:'Third-party PDF mocks', desc:'Papers transcribed from third-party PDFs. Unverified, and not official SIU papers. The SIBM Pune set is a mock, not a PYQ.'},
  {key:'attached', title:'Attached PDF sets (30–37)', desc:'Eight PDFs added on 30 Nov 2026. These are third-party or memory-based; questions without printed options or answers are removed from the runtime bank.'}
];
const ORIGIN_INFO = {
  'pyq-apti4all':{label:'PYQ', cls:'pyq'},
  'pdf-cracku':{label:'PDF PYQ', cls:'pdf'},
  'pdf-attached':{label:'PDF', cls:'pdf'},
  'third-party-mock':{label:'MOCK', cls:'mock'},
  'time-mock':{label:'TIME', cls:'time'}
};

function obj(o){ return (o && typeof o==='object' && !Array.isArray(o)) ? o : {}; }
function hashString(s){
  let h=0; for(let i=0;i<s.length;i++){ h=((h<<5)-h)+s.charCodeAt(i); h|=0; }
  return Math.abs(h).toString(36);
}
function normalizeAttempt(a, index){
  if(!a || typeof a!=='object' || Array.isArray(a)) return null;
  const out=Object.assign({}, a);
  if(!out.id) out.id='legacy-'+index+'-'+hashString(JSON.stringify([out.label,out.date,out.score,out.total]));
  if(!out.kind) out.kind=/^Mock\s+\d+/.test(out.label||'')?'mock':'practice';
  if(!Array.isArray(out.rows)) out.rows=[];
  if(!out.at && out.date) out.at=out.date;
  out.legacy = out.legacy===true || out.rows.length===0;
  return out;
}
function normalizeProgress(raw){
  const p=Object.assign({schemaVersion:SCHEMA_VERSION, seen:{}, answers:{}, flagged:{}, attempts:[], resolved:{}, dailyHistory:{}, theme:undefined, lastExport:null}, raw||{});
  p.seen=obj(p.seen); p.answers=obj(p.answers); p.flagged=obj(p.flagged);
  p.resolved=obj(p.resolved); p.dailyHistory=obj(p.dailyHistory);
  p.attempts=(Array.isArray(p.attempts)?p.attempts:[]).map(normalizeAttempt).filter(Boolean);
  p.schemaVersion=SCHEMA_VERSION;
  return p;
}
function loadProgress(){
  try { return JSON.parse(localStorage.getItem(PKEY)) || {}; } catch(e){ return {}; }
}
const initialProgress = loadProgress();
let prog = normalizeProgress(initialProgress);
if(initialProgress.schemaVersion!==SCHEMA_VERSION){
  try{ localStorage.setItem(PKEY, JSON.stringify(prog)); }catch(e){}
}
let quiz = null, lastResult = null, timerHandle = null, pendingResultId = null;
function saveProgress(){ try{ localStorage.setItem(PKEY, JSON.stringify(prog)); }catch(e){} }

/* ---------------- active quiz persistence ---------------- */
function loadActiveQuiz(){
  try{
    const saved=JSON.parse(localStorage.getItem(QKEY));
    if(!saved || !Array.isArray(saved.ids) || !saved.ids.length) return null;
    if(!Number.isFinite(Number(saved.endAt))) return null;
    saved.answers=obj(saved.answers);
    saved.flagged=obj(saved.flagged);
    saved.ids=saved.ids.filter(id=>BY_ID.has(id));
    if(!saved.ids.length) return null;
    saved.index=Math.min(Math.max(0,Number(saved.index)||0),saved.ids.length-1);
    saved.endAt=Number(saved.endAt);
    saved.started=Number(saved.started)||Date.now();
    saved.minutes=Number(saved.minutes)||Math.max(1,Math.round((saved.endAt-saved.started)/60000));
    return saved;
  }catch(e){ return null; }
}
function saveActiveQuiz(){
  try{
    if(quiz) localStorage.setItem(QKEY, JSON.stringify(quiz));
    else localStorage.removeItem(QKEY);
  }catch(e){}
}
function clearActiveQuiz(){ try{ localStorage.removeItem(QKEY); }catch(e){} }

/* ---------------- progress backup ---------------- */
function updateProgressNote(){
  const el=document.getElementById('progressNote'); if(!el) return;
  const n=(prog.attempts||[]).length;
  const backup=prog.lastExport ? ' · Backed up '+new Date(prog.lastExport).toLocaleDateString() : ' · Not backed up yet';
  el.textContent=`${n} quiz attempt${n===1?'':'s'} in this browser${backup}. Export to save a file copy.`;
}
function exportProgress(){
  prog.lastExport = new Date().toISOString();
  saveProgress(); updateProgressNote();
  const payload={app:'SNAP 2026 Exam Portal',key:PKEY,version:SCHEMA_VERSION,schemaVersion:SCHEMA_VERSION,exportedAt:prog.lastExport,builtAt:META.builtAt||null,progress:prog};
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.download='snap-progress-'+prog.lastExport.slice(0,10)+'.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast('Progress exported — keep the JSON inside Exam_Portal/progress/.');
}
function attemptKey(a){
  if(a && a.id) return 'id:'+a.id;
  return JSON.stringify([a&&a.label,a&&a.date,a&&a.score,a&&a.total]);
}
function importProgress(data){
  const p = data && data.progress ? data.progress : data;
  if(!p || typeof p!=='object' || Array.isArray(p)) throw new Error('That file does not contain portal progress.');
  const incoming=obj(p);
  prog.seen    = Object.assign({}, obj(incoming.seen), obj(prog.seen));
  prog.answers = Object.assign({}, obj(incoming.answers), obj(prog.answers));
  prog.flagged = Object.assign({}, obj(incoming.flagged), obj(prog.flagged));
  prog.resolved = Object.assign({}, obj(incoming.resolved), obj(prog.resolved));
  prog.dailyHistory = Object.assign({}, obj(incoming.dailyHistory), obj(prog.dailyHistory));
  const existing=(prog.attempts||[]).filter(a=>a && typeof a==='object');
  const keys=new Set(existing.map(attemptKey));
  let added=0;
  (Array.isArray(incoming.attempts)?incoming.attempts:[]).forEach((a,i)=>{
    if(!a || typeof a!=='object') return;
    const normalized=normalizeAttempt(a,i);
    if(!normalized) return;
    const k=attemptKey(normalized);
    if(!keys.has(k)){ keys.add(k); existing.push(normalized); added++; }
  });
  prog.attempts=existing;
  prog.schemaVersion=SCHEMA_VERSION;
  saveProgress(); applyTheme(); updateProgressNote(); updateHistoryNav(); updateMistakeNav(); route();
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

/* ---------------- metadata helpers ---------------- */
function count(key, fallback){
  const v=META_COUNTS[key];
  return Number.isFinite(v) ? v : fallback;
}
function practicePool(){
  return BANK.filter(q=>q && q.quiz_ready!==false && !q.duplicate_of);
}
function originBadge(q){
  if(!q || q.origin==='original' || !q.origin) return '';
  const info=ORIGIN_INFO[q.origin];
  if(!info) return '';
  return `<span class="badge ${info.cls}">${info.label}</span>`;
}
function questionImage(q){
  if(!q || !q.image) return '';
  return `<img class="q-image" src="${esc(q.image)}" alt="Question figure" loading="lazy">`;
}
function optionImage(q,k){
  const imgs=q && q.option_images;
  if(!Array.isArray(imgs) || !imgs[k]) return '';
  return `<img class="option-image" src="${esc(imgs[k])}" alt="Option ${String.fromCharCode(65+k)} diagram" loading="lazy">`;
}
function mockMeta(n){
  const key=String(n);
  const ids=MOCKS[key]||[];
  const fallback={
    title:'Mock '+n, group:'original', badge:'ORIGINAL', pattern:'SNAP 2026 · 4 sections',
    year:2026, source:'Original', note:'', questions:ids.length,
    minutes:Math.min(60,Math.max(3,ids.length||60)),
    isFull:ids.length>=60, archived:false, docBase:`06_Mock_Tests/Mock_${String(n).padStart(2,'0')}/`
  };
  return Object.assign(fallback, MOCK_META[key]||{}, {questions:ids.length, minutes:(MOCK_META[key]&&MOCK_META[key].minutes)||fallback.minutes});
}
function mockAttempted(n){
  const re=new RegExp('^Mock\\s+0?'+Number(n)+'\\b');
  return (prog.attempts||[]).some(a=>re.test(String(a.label||'')));
}
function mockMinutes(n){ return mockMeta(n).minutes; }
function mockDoc(n, name){ return mockMeta(n).docBase+name; }
function activeMockIds(){ return Object.keys(MOCKS).filter(n=>!mockMeta(n).archived && mockMeta(n).group!=='original'); }
let _archivedMockIds=null;
function archivedMockIds(){
  if(_archivedMockIds) return _archivedMockIds;
  const set=new Set();
  Object.keys(MOCKS).forEach(n=>{
    if(mockMeta(n).archived || mockMeta(n).group==='original') (MOCKS[n]||[]).forEach(id=>set.add(id));
  });
  _archivedMockIds=set;
  return set;
}
function dailyPool(){
  const archived=archivedMockIds();
  return practicePool().filter(q=>!archived.has(q.id));
}

/* ---------------- daily drill and mistake notebook ---------------- */
const DAILY_QUOTAS={English:3, LR:3, Quant:3, Ethics:1};
function localDateKey(d){
  d=d||new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function seedNumber(str){
  let h=2166136261;
  for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619); }
  return h>>>0;
}
function mulberry32(a){
  return function(){
    a|=0; a=(a+0x6D2B79F5)|0;
    let t=Math.imul(a^(a>>>15),1|a);
    t=(t+Math.imul(t^(t>>>7),61|t))^t;
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
function seededShuffle(arr, seed){
  const out=arr.slice(); const rnd=mulberry32(seedNumber(seed));
  for(let i=out.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [out[i],out[j]]=[out[j],out[i]]; }
  return out;
}
function dailyPlanIds(){
  const key=localDateKey();
  const pool=dailyPool();
  const used=new Set(), ids=[];
  Object.keys(DAILY_QUOTAS).forEach(section=>{
    const picks=seededShuffle(pool.filter(q=>q.section===section && !used.has(q.id)), key+'|'+section).slice(0,DAILY_QUOTAS[section]);
    picks.forEach(q=>{ used.add(q.id); ids.push(q.id); });
  });
  if(ids.length<10){
    const rest=seededShuffle(pool.filter(q=>!used.has(q.id)), key+'|fill');
    rest.slice(0,10-ids.length).forEach(q=>{ used.add(q.id); ids.push(q.id); });
  }
  return ids.slice(0,10);
}
function dailyStreak(){
  const hist=prog.dailyHistory||{};
  const d=new Date();
  if(!hist[localDateKey(d)]) d.setDate(d.getDate()-1);
  let n=0;
  while(hist[localDateKey(d)]){ n++; d.setDate(d.getDate()-1); }
  return n;
}
function dailyStatus(){
  const key=localDateKey();
  const record=(prog.dailyHistory||{})[key]||null;
  return {key, ids:dailyPlanIds(), record, done:!!record, streak:dailyStreak()};
}
function startDailyDrill(force){
  const ds=dailyStatus();
  if(!force && ds.record && ds.record.attemptId && (prog.attempts||[]).some(a=>a.id===ds.record.attemptId)){
    navigate('#/result/'+encodeURIComponent(ds.record.attemptId));
    return;
  }
  if(!ds.ids.length) return toast('No daily drill questions are available.');
  startQuiz(ds.ids, 'Daily drill · '+ds.key, Math.max(5,ds.ids.length), 'daily');
}
function mistakeEntries(){
  const map=new Map();
  (prog.attempts||[]).forEach(a=>{
    const flagged=new Set(Array.isArray(a.flagged)?a.flagged:[]);
    (a.rows||[]).forEach(row=>{
      const q=BY_ID.get(row.id); if(!q) return;
      const blank=row.a===undefined;
      const wrong=!blank && !row.ok;
      const isFlagged=flagged.has(row.id);
      if(!blank && !wrong && !isFlagged) return;
      const at=a.finishedAt||a.at||a.date||0;
      let e=map.get(row.id);
      if(!e){
        e={id:row.id,q,count:0,wrong:0,blank:0,flagged:0,lastAt:at,lastLabel:a.label,lastAttemptId:a.id};
        map.set(row.id,e);
      }
      e.count++;
      if(wrong)e.wrong++;
      if(blank)e.blank++;
      if(isFlagged)e.flagged++;
      const t=timeValue(at), prev=timeValue(e.lastAt);
      if(t>=prev){ e.lastAt=at; e.lastLabel=a.label; e.lastAttemptId=a.id; }
    });
  });
  const resolved=obj(prog.resolved);
  return [...map.values()].map(e=>{
    const resolvedAt=resolved[e.id]||null;
    const isResolved=!!resolvedAt && timeValue(resolvedAt)>=timeValue(e.lastAt);
    return Object.assign({},e,{resolvedAt,isResolved});
  }).sort((a,b)=>timeValue(b.lastAt)-timeValue(a.lastAt));
}
function unresolvedMistakes(){ return mistakeEntries().filter(e=>!e.isResolved); }
function updateMistakeNav(){
  const el=document.getElementById('nav-mistakes');
  if(el) el.textContent=String(unresolvedMistakes().length);
}
function aggregateAttemptStats(){
  const sectionAgg={}, topicAgg={};
  (prog.attempts||[]).forEach(a=>{
    (a.rows||[]).forEach(row=>{
      const q=BY_ID.get(row.id); if(!q) return;
      const sec=q.section||'Unknown';
      sectionAgg[sec]=sectionAgg[sec]||{correct:0,wrong:0,blank:0,total:0};
      topicAgg[q.topic]=topicAgg[q.topic]||{correct:0,wrong:0,blank:0,total:0};
      [sectionAgg[sec],topicAgg[q.topic]].forEach(agg=>{
        agg.total++;
        if(row.a===undefined) agg.blank++;
        else if(row.ok) agg.correct++;
        else agg.wrong++;
      });
    });
  });
  return {sectionAgg,topicAgg};
}
function weakTopicsFrom(topicAgg, limit, minAnswered){
  limit=limit||8; minAnswered=minAnswered||4;
  return Object.entries(topicAgg)
    .filter(([topic,agg])=>(agg.correct+agg.wrong)>=minAnswered)
    .map(([topic,agg])=>({
      topic,total:agg.total,answered:agg.correct+agg.wrong,
      accuracy:Math.round(agg.correct/Math.max(1,agg.correct+agg.wrong)*100)
    }))
    .sort((a,b)=>a.accuracy-b.accuracy)
    .slice(0,limit);
}

/* ---------------- utils ---------------- */
function esc(s){ return String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function daysLeft(){
  const now=new Date();
  const next=ATTEMPT_DATES.find(a=>a.date>now);
  if(next){
    const d=Math.max(0,Math.ceil((next.date-now)/86400000));
    return d===0?`${next.label} today`:`${d} day${d===1?'':'s'} to ${next.label}`;
  }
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
function timeValue(v){
  if(typeof v==='number' && Number.isFinite(v)) return v;
  const t=Date.parse(v);
  return Number.isFinite(t)?t:0;
}
function formatWhen(at){
  if(!at) return '—';
  const d=new Date(at);
  return isNaN(d.getTime())?String(at):d.toLocaleDateString('en-IN');
}

/* ---------------- markdown (lightweight, offline) ---------------- */
function mathToText(input){
  const s=String(input||'');
  const C={
    times:'×',div:'÷',pm:'±',cdot:'·',approx:'≈',ne:'≠',le:'≤',ge:'≥',
    pi:'π',theta:'θ',alpha:'α',beta:'β',Sigma:'Σ',Delta:'Δ',circ:'°',
    log:'log',sin:'sin',cos:'cos',tan:'tan',cot:'cot',sec:'sec',csc:'csc',
    Rightarrow:'⇒',iff:'⇔',quad:' ',qquad:'  '
  };
  const E={'%':'%','$':'$','_':'_','&':'&','#':'#','{':'{','}':'}',' ':' ',',':' ',';':' ','!':' '};
  const readGroup=(str,i)=>{
    while(i<str.length && /\s/.test(str[i])) i++;
    if(i>=str.length || str[i]!=='{') return ['',i];
    let depth=0,start=i+1;
    for(let j=i;j<str.length;j++){
      if(str[j]==='{') depth++;
      else if(str[j]==='}'){ depth--; if(depth===0) return [str.slice(start,j),j+1]; }
    }
    return [str.slice(start),str.length];
  };
  const readBracket=(str,i)=>{
    while(i<str.length && /\s/.test(str[i])) i++;
    if(i>=str.length || str[i]!=='[') return ['',i];
    const end=str.indexOf(']',i+1);
    return end<0?['',i]:[str.slice(i+1,end),end+1];
  };
  const wrapFrac=x=>{
    x=String(x||'').trim();
    if(!x) return '';
    if(/[+\-=\/]/.test(x) && !(x.startsWith('(')&&x.endsWith(')'))) return '('+x+')';
    return x;
  };
  const fmtFrac=(num,den)=>{
    num=wrapFrac(num); den=wrapFrac(den);
    return den?num+'/'+den:num;
  };
  let out='', i=0;
  while(i<s.length){
    if(s.startsWith('\\frac',i)||s.startsWith('\\dfrac',i)||s.startsWith('\\tfrac',i)){
      const cmdLen=s.startsWith('\\frac',i)?5:6;
      let j=i+cmdLen;
      let g=readGroup(s,j); const num=g[0]; j=g[1];
      g=readGroup(s,j); const den=g[0]; j=g[1];
      out+=fmtFrac(mathToText(num),mathToText(den)); i=j; continue;
    }
    if(s.startsWith('\\sqrt',i)){
      let j=i+5, index='';
      if(s[j]==='['){ const b=readBracket(s,j); index=b[0]; j=b[1]; }
      const g=readGroup(s,j); const body=mathToText(g[0]); j=g[1];
      out+=index?('√['+index+']('+body+')'):('√('+body+')'); i=j; continue;
    }
    if(s.startsWith('\\overline',i)){
      const g=readGroup(s,i+9); const body=mathToText(g[0]);
      out+=[...body].map(ch=>ch+'\u0305').join(''); i=g[1]; continue;
    }
    const word=s.slice(i).match(/^\\([a-zA-Z]+)/);
    if(word && ['\\text','\\mathrm','\\mathbf','\\operatorname'].includes(word[0])){
      const g=readGroup(s,i+word[0].length);
      out+=mathToText(g[0]); i=g[1]; continue;
    }
    if(s.startsWith('\\left',i)||s.startsWith('\\right',i)){
      i+=s.startsWith('\\left',i)?5:6; continue;
    }
    if(s.startsWith('\\(',i)||s.startsWith('\\)',i)||s.startsWith('\\[',i)||s.startsWith('\\]',i)){
      i+=2; continue;
    }
    if(s[i]==='\\'){
      if(s[i+1]==='\\'){ out+='\n'; i+=2; continue; }
      if(word){
        const cmd=word[1]; i+=word[0].length;
        if(C[cmd]!==undefined) out+=C[cmd];
        continue;
      }
      if(i+1<s.length){ const c=s[i+1]; out+=(E[c]!==undefined?E[c]:c); i+=2; continue; }
      i++; continue;
    }
    if(s[i]==='$'){ i++; continue; }
    out+=s[i]; i++;
  }
  return out.replace(/[{}]/g,'').replace(/\u00a0/g,' ').replace(/[ \t]{2,}/g,' ');
}
function texReadable(s){ return mathToText(s); }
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
  const raw = location.hash || '#/';
  const r = raw.replace(/^#/, '');
  const nav = r.split('/')[1] || '';
  document.querySelectorAll('.nav-item').forEach(b=>{
    const match=b.dataset.route==='#/'+nav || (nav===''&&b.dataset.route==='#/') ||
      (nav==='result'&&b.dataset.route==='#/history');
    b.classList.toggle('active',match);
    if(match) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current');
  });
  updateActiveBar();
  if(r==='/'||r==='') return renderDashboard();
  if(r.startsWith('/material')) return renderMaterial(r.startsWith('/material/')?decodeURIComponent(r.slice(10)):'');
  if(r.startsWith('/mocks')) return renderMocks();
  if(r.startsWith('/mock/')) return renderMockDetail(r.split('/')[2]);
  if(r.startsWith('/practice')) return renderPractice();
  if(r.startsWith('/history')) return renderHistory();
  if(r.startsWith('/mistakes')) return renderMistakes();
  if(r.startsWith('/pyq')) return renderPYQ();
  if(r.startsWith('/revision')) return renderRevision();
  if(r.startsWith('/planner')) return renderPlanner();
  if(r.startsWith('/resources')) return renderResources();
  if(r.startsWith('/doc/')) return renderDoc(decodeURIComponent(r.slice(5)));
  if(r.startsWith('/question/')) return renderQuestion(decodeURIComponent(r.slice(10)));
  if(r.startsWith('/search/')) return renderSearch(decodeURIComponent(r.slice(8)));
  if(r.startsWith('/quiz')) return renderQuiz();
  if(r.startsWith('/result/')) return renderResult(decodeURIComponent(r.slice(8)));
  if(r.startsWith('/result')) return renderResult('');
  renderDashboard();
}
window.addEventListener('hashchange', route);

/* ---------------- views ---------------- */
function renderDashboard(){
  const attempts = prog.attempts||[];
  const answeredCount = Object.keys(prog.answers||{}).filter(id=>{
    const q=BY_ID.get(id); return q && q.quiz_ready!==false && !q.duplicate_of;
  }).length;
  const last = attempts[attempts.length-1];
  const mockCount = count('activeMocks', activeMockIds().length);
  const quizReady = count('quizReady', BANK.length);
  const uniquePractice = count('uniquePractice', practicePool().length);
  const topicNotes = count('topicNotes', 49);
  const verifiedPyq = count('verifiedPyq', 0);
  const paperOnly = count('paperOnly', 0);
  const duplicateCopies = count('duplicateCopies', 0);
  const answeredPct = Math.min(100, Math.round(answeredCount/Math.max(1,uniquePractice)*100));
  const remaining = quiz ? Math.max(0,Math.round((quiz.endAt-Date.now())/1000)) : 0;
  const daily = dailyStatus();
  const dailyAttempt = daily.record ? (prog.attempts||[]).find(a=>a.id===daily.record.attemptId) : null;
  const unresolved = unresolvedMistakes();
  const weak = weakTopicsFrom(aggregateAttemptStats().topicAgg,1,4)[0]||null;
  view.innerHTML = `
    <div class="hero">
      <div class="eyebrow">Your offline command centre</div>
      <h1>SNAP 2026 Exam Portal</h1>
      <p>Everything in one place: ${mockCount} timed sets, ${uniquePractice.toLocaleString()} unique practice questions, ${verifiedPyq} verified third-party PYQs, ${topicNotes} topic notes and a realistic 14-day plan.</p>
      <div class="chips"><span class="chip">📅 ${daysLeft()}</span><span class="chip">60 Q · 60 marks · 60 min</span><span class="chip">4 sections incl. Ethics</span></div>
    </div>
    ${quiz?`<div class="alert"><b>Test in progress:</b> ${esc(quiz.label)} — ${fmtTime(remaining)} left. <a href="#/quiz">Resume attempt →</a></div>`:''}
    <div class="alert"><b>Heads up:</b> SNAP 2026 officially includes a fourth section — <b>Ethics, Morality and Values (10 questions)</b>. Older three-section material is out of date. <a href="#/doc/00_Exam_Overview/SNAP_Exam_Pattern.md">Read the official pattern →</a></div>
    <div class="grid cols-4" style="margin-bottom:22px">
      <div class="stat"><b>${mockCount}</b><span>Timed sets</span></div>
      <div class="stat"><b>${quizReady.toLocaleString()}</b><span>Quiz-ready questions</span></div>
      <div class="stat"><b>${topicNotes}</b><span>Detailed topic notes</span></div>
      <div class="stat"><b>${attempts.length}</b><span>Attempts by you</span></div>
    </div>
    <h2>Today's focus</h2>
    <div class="grid cols-3" style="margin-bottom:8px">
      <div class="card focus-card">
        <span class="card-icon">🎯</span>
        <h3>Daily drill</h3>
        <p>${daily.done?`Completed today — <b>${Number(daily.record.score||0).toFixed(2)} / ${daily.record.total}</b>.`:`10 mixed questions · ~10 min · ${daily.streak?daily.streak+' day streak':'build a streak'}.`}</p>
        <div class="btn-row">${dailyAttempt?`<a class="btn small secondary" href="#/result/${encodeURIComponent(dailyAttempt.id)}">Review today</a><button class="btn small ghost" id="retakeDaily">Retake</button>`:'<button class="btn small" id="startDaily">Start daily drill</button>'}</div>
      </div>
      <div class="card focus-card">
        <span class="card-icon">🧩</span>
        <h3>${weak?esc(weak.topic):'Calibrate with a mock'}</h3>
        <p>${weak?`${weak.accuracy}% accuracy across ${weak.answered} answered questions.`:'No weak-topic data yet. Take a mock or a 20-question set.'}</p>
        <div class="btn-row">${weak?'<button class="btn small secondary" id="focusPractice">Practice this topic</button>':''}<a class="btn small ghost" href="#/history">Progress</a></div>
      </div>
      <div class="card focus-card">
        <span class="card-icon">🩹</span>
        <h3>Mistake notebook</h3>
        <p>${unresolved.length?`${unresolved.length} unresolved question${unresolved.length===1?'':'s'} from your attempts.`:'No unresolved mistakes. Nice work.'}</p>
        <div class="btn-row"><a class="btn small secondary" href="#/mistakes">Open notebook →</a></div>
      </div>
    </div>
    <h2>Jump in</h2>
    <div class="grid cols-3">
      ${card('📖','Study Material','Browse every study note by subject folder — Quant, LR, English, Ethics and more.','#/material','Browse notes')}
      ${card('📝','Mock Tests',`${mockCount} timed PYQ/PDF sets. The 20 original mock papers are kept as documents only because they do not match the current exam difficulty.`,'#/mocks','Open mocks')}
      ${card('🧠','Practice Bank',`${uniquePractice.toLocaleString()} unique practice questions with filters and timed sets.`,'#/practice','Browse questions')}
      ${card('🗂️','Previous Year Qs',`${verifiedPyq} verified third-party PYQs, labelled by source and confidence. No fabricated official papers.`,'#/pyq','Inspect PYQs')}
      ${card('⚡','Revision','Formula sheets, vocabulary and 15-minute daily revision plans.','#/revision','Revise now')}
      ${card('📅','Study Planner','14-day roadmap to Test 1, three-attempt calendar and trackers.','#/planner','Open planner')}
      ${card('📚','Resources','Official sources, books, free resources and the full citation log.','#/resources','View resources')}
    </div>
    <h2>Your progress</h2>
    <div class="grid cols-2">
      <div class="card"><h3>Questions answered</h3><p>${answeredCount} of ${uniquePractice.toLocaleString()} unique practice questions answered in this browser.</p>
        <div class="progress-track"><div class="progress-fill" style="width:${answeredPct}%"></div></div>
        ${paperOnly||duplicateCopies?`<p class="small-copy">${paperOnly?`${paperOnly} paper-only questions · `:''}${duplicateCopies} duplicate copies are excluded from practice to keep sets clean.</p>`:''}
        <div class="btn-row"><a class="btn small secondary" href="#/history">View progress →</a></div>
      </div>
      <div class="card"><h3>Last attempt</h3><p>${last? `${esc(last.label)} — ${esc(last.score)} / ${esc(last.total)} on ${esc(last.date)}`:'No attempt recorded yet. Start with Mock 21 or a 20-question practice set.'}</p>
        <div class="btn-row">${last?`<a class="btn small secondary" href="#/result/${encodeURIComponent(last.id)}">Review last attempt</a>`:''}<button class="btn small" data-go="#/mocks">Take a mock</button><button class="btn small ghost" data-go="#/practice">Quick practice</button></div>
      </div>
    </div>`;
  const dailyBtn=document.getElementById('startDaily');
  if(dailyBtn) dailyBtn.addEventListener('click',()=>startDailyDrill(false));
  const retakeBtn=document.getElementById('retakeDaily');
  if(retakeBtn) retakeBtn.addEventListener('click',()=>startDailyDrill(true));
  const focusBtn=document.getElementById('focusPractice');
  if(focusBtn && weak) focusBtn.addEventListener('click',()=>{
    pf.section='All'; pf.topic=weak.topic; pf.q=''; shown=30; expanded.clear(); navigate('#/practice');
  });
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

let mockStatusFilter = 'all';
let resultFilter = 'all';
let resultFilterId = null;

function mockCard(n){
  const meta=mockMeta(n);
  const ids=MOCKS[String(n)]||[];
  const done=mockAttempted(n);
  const badgeClass=(meta.badge||'PDF').toLowerCase();
  const source=meta.sourceUrl
    ? `<a class="btn small ghost" href="${esc(meta.sourceUrl)}" target="_blank" rel="noopener">Source ↗</a>`
    : (meta.sourcePdf ? `<a class="btn small ghost" href="${esc(meta.sourcePdf)}" target="_blank" rel="noopener">Source PDF ↗</a>` : '');
  return `<div class="card mock-card">
    <div class="pyq-head"><h3>${meta.group==='original'?'Mock '+n:'Mock '+n+' — '+esc(meta.title)}</h3><span class="badge ${badgeClass}">${esc(meta.badge)}</span></div>
    <p>${esc(meta.note||'')}${meta.note?' · ':''}${ids.length} quiz-ready question${ids.length===1?'':'s'} · ~${meta.minutes} min · ${esc(meta.pattern)}${done?' · <b>Attempted</b>':''}</p>
    <div class="btn-row">
      <button class="btn small" data-quiz="${n}">▶ Take timed quiz</button>
      <a class="btn small ghost" href="#/doc/${encodeURIComponent(meta.docBase+'Question_Paper.md')}">Question paper</a>
      <a class="btn small ghost" href="#/doc/${encodeURIComponent(meta.docBase+'Answer_Key.md')}">Answer key</a>
      <a class="btn small ghost" href="#/doc/${encodeURIComponent(meta.docBase+'Detailed_Solutions.md')}">Solutions</a>
      <a class="btn small ghost" href="#/doc/${encodeURIComponent(meta.docBase+'Performance_Analysis.md')}">Analysis sheet</a>
      ${source}
    </div>
  </div>`;
}
function renderMocks(){
  const allIds=activeMockIds();
  const total=allIds.length;
  const attemptedCount=allIds.filter(mockAttempted).length;
  const groups=MOCK_GROUP_INFO.map(group=>{
    const items=Object.keys(MOCKS)
      .filter(n=>!mockMeta(n).archived && mockMeta(n).group===group.key)
      .filter(n=>{
        if(mockStatusFilter==='attempted') return mockAttempted(n);
        if(mockStatusFilter==='unattempted') return !mockAttempted(n);
        return true;
      })
      .sort((a,b)=>(+a)-(+b));
    return Object.assign({},group,{items});
  }).filter(group=>group.items.length);
  const visible=groups.reduce((n,g)=>n+g.items.length,0);
  const scope=visible===total?`${total} timed sets`:`${visible} of ${total} timed sets`;
  view.innerHTML=`<div class="eyebrow">Full-length tests</div><h1>Mock Tests</h1>
    <p class="subtitle">${scope}: verified PYQ and third-party PDF sets. The 20 original mock papers are kept as documents only; their questions were removed from the runtime bank because they do not match the current exam difficulty.</p>
    <div class="filters">
      <select id="fMockStatus">
        <option value="all" ${mockStatusFilter==='all'?'selected':''}>All mocks (${total})</option>
        <option value="unattempted" ${mockStatusFilter==='unattempted'?'selected':''}>Unattempted (${total-attemptedCount})</option>
        <option value="attempted" ${mockStatusFilter==='attempted'?'selected':''}>Attempted (${attemptedCount})</option>
      </select>
    </div>
    ${groups.length?groups.map(group=>`${group.hideHeader?'':`<h2>${esc(group.title)} <span class="badge">${group.items.length}</span></h2>
      <p class="subtitle">${esc(group.desc)}</p>`}
      <div class="grid cols-2">${group.items.map(mockCard).join('')}</div>`).join(''):'<div class="empty">No mocks match this filter.</div>'}
    <div class="alert">The <b>Take timed quiz</b> button runs the questions with negative marking (−0.25 per wrong answer). Partial sets use one minute per question; full papers use 60 minutes. Use the document links to read or print the paper.</div>`;
  document.getElementById('fMockStatus').addEventListener('change',e=>{
    mockStatusFilter=e.target.value;
    renderMocks();
  });
  view.querySelectorAll('[data-quiz]').forEach(b=>b.addEventListener('click',()=>{
    const n=b.dataset.quiz;
    const meta=mockMeta(n);
    startQuiz(MOCKS[n]||[], 'Mock '+n, meta.minutes, 'mock');
  }));
}
function renderMockDetail(n){
  if(!MOCKS[n]) return view.innerHTML='<div class="empty">Mock not found.</div>';
  const meta=mockMeta(n);
  if(meta.archived){
    view.innerHTML=`<div class="empty">This original mock is archived because it does not match the current exam difficulty.<br><a href="#/mocks">Open the active mock catalog</a> or <a href="#/material">browse its documents</a>.</div>`;
    return;
  }
  const ids=MOCKS[n]||[];
  view.innerHTML=`<div class="eyebrow">Mock ${n}</div><h1>Mock ${n} — ${esc(meta.title)}</h1>
   <p class="subtitle">${esc(meta.note||'')} · ${ids.length} quiz-ready questions · ~${meta.minutes} min · ${esc(meta.pattern)}</p>
   <div class="grid cols-2">
    ${card('📄','Question paper','The paper as stored in your workspace.','#/doc/'+encodeURIComponent(meta.docBase+'Question_Paper.md'),'Read paper')}
    ${card('🔑','Answer key','Letter answers only — check after finishing.','#/doc/'+encodeURIComponent(meta.docBase+'Answer_Key.md'),'Read key')}
    ${card('💡','Detailed solutions','Step-by-step explanation for the paper.','#/doc/'+encodeURIComponent(meta.docBase+'Detailed_Solutions.md'),'Read solutions')}
    ${card('📊','Performance analysis','Fill-in template: accuracy, time, error tags and action plan.','#/doc/'+encodeURIComponent(meta.docBase+'Performance_Analysis.md'),'Open template')}
   </div>
   <p style="margin-top:18px"><button class="btn" id="startMock">▶ Start ${meta.minutes}-minute timed quiz</button>
   ${meta.sourceUrl?`<a class="btn ghost" href="${esc(meta.sourceUrl)}" target="_blank" rel="noopener">Source ↗</a>`:''}
   ${meta.sourcePdf?`<a class="btn ghost" href="${esc(meta.sourcePdf)}" target="_blank" rel="noopener">Source PDF ↗</a>`:''}</p>`;
  document.getElementById('startMock').addEventListener('click',()=>startQuiz(ids,'Mock '+n,meta.minutes,'mock'));
}

/* ---------------- practice ---------------- */
let pf = {section:'All', topic:'All', difficulty:'All', q:''};
let shown = 30;
let mistakeFilter = 'unresolved';
const expanded = new Set();
function filteredQuestions(){
  return practicePool().filter(q=>{
    if(pf.section!=='All' && q.section!==pf.section) return false;
    if(pf.topic!=='All' && q.topic!==pf.topic) return false;
    if(pf.difficulty!=='All' && q.difficulty!==pf.difficulty) return false;
    if(pf.q && !(q.stem+' '+q.topic).toLowerCase().includes(pf.q.toLowerCase())) return false;
    return true;
  });
}
function renderPractice(){
  const pool=practicePool();
  const sections=['All',...Object.keys(SECTION_LABEL)];
  const topics=['All',...Array.from(new Set(pool.filter(q=>pf.section==='All'||q.section===pf.section).map(q=>q.topic))).sort()];
  if(!topics.includes(pf.topic)) pf.topic='All';
  const list=filteredQuestions();
  const hiddenPaper=count('paperOnly',0);
  const hiddenDupes=count('duplicateCopies',0);
  view.innerHTML=`<div class="eyebrow">Practice question bank</div><h1>Practice Bank</h1>
   <p class="subtitle">${pool.length.toLocaleString()} unique practice questions with answers, explanations and shortcuts. Filter, browse, or start a timed set.</p>
   ${hiddenPaper||hiddenDupes?`<div class="alert small-alert"><b>Clean sets:</b> ${hiddenPaper?`${hiddenPaper} paper-only questions (no printed options/answer)`:''}${hiddenPaper&&hiddenDupes?' and ':''}${hiddenDupes?`${hiddenDupes} duplicate copies`:''} are excluded from practice to keep sets clean.</div>`:''}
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
    const n=Math.min(20,pool.length);
    startQuiz(pool.slice(0,n),'Practice set · '+n+' Q',n,'practice');
  });
  const more=document.getElementById('loadMore'); if(more) more.addEventListener('click',()=>{shown+=30;renderPractice();});
  bindQuestionItems();
}
function qItem(q){
  const open=expanded.has(q.id);
  const seen=prog.seen&&prog.seen[q.id];
  const answer=(typeof q.answer==='number' && q.options[q.answer]) ? q.options[q.answer] : null;
  return `<div class="q-item" data-id="${q.id}">
    <div class="q-meta"><span class="q-id">${q.id}</span><span>${esc(q.topic)}</span>${originBadge(q)}${badge(q.difficulty)}<span>~${q.time}s</span>${seen?'<span class="badge official">seen</span>':''}</div>
    <div class="q-stem">${esc(q.stem)}</div>
    ${questionImage(q)}
    <ul class="opts">${q.options.map((o,k)=>`<li>${esc(o)}${optionImage(q,k)}</li>`).join('')}</ul>
    <div class="btn-row" style="margin-top:10px"><button class="btn small secondary" data-answer="${q.id}">${open?'Hide answer':'Show answer'}</button></div>
    ${open?`<div class="answer-box"><b>${answer?'Answer ('+esc(answer.charAt(1))+')':'Answer not available'}</b>${answer?' — '+esc(q.explanation):' — this source item has no printed answer/options and is shown for reference only.'}${q.shortcut?`<div class="shortcut">Shortcut: ${esc(q.shortcut)}</div>`:''}</div>`:''}
  </div>`;
}
function bindQuestionItems(){
  view.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{
    const id=b.dataset.answer;
    if(expanded.has(id)) expanded.delete(id); else { expanded.add(id); prog.seen[id]=true; saveProgress(); }
    renderPractice();
  }));
}
function renderQuestion(id){
  const q=BY_ID.get(id);
  if(!q){ view.innerHTML=`<div class="empty">Question not found: ${esc(id)}<br><a href="#/practice">Back to practice</a></div>`; return; }
  const answer=(typeof q.answer==='number' && q.options[q.answer]) ? q.options[q.answer] : null;
  view.innerHTML=`<div class="eyebrow">Question detail</div>
    <h1>${esc(q.id)}</h1>
    <div class="crumb"><a href="#/practice">Practice Bank</a> / ${esc(q.section)} / ${esc(q.topic)}</div>
    <div class="q-item">
      <div class="q-meta"><span class="q-id">${esc(q.id)}</span><span>${esc(SECTION_LABEL[q.section]||q.section)}</span><span>${esc(q.topic)}</span>${originBadge(q)}${badge(q.difficulty)}<span>~${q.time}s</span></div>
      <div class="q-stem">${esc(q.stem)}</div>
      ${questionImage(q)}
      <ul class="opts">${q.options.map((o,i)=>`<li class="${i===q.answer?'correct':''}">${esc(o)}${optionImage(q,i)}</li>`).join('')}</ul>
      <div class="answer-box"><b>${answer?'Answer ('+esc(answer.charAt(1))+')':'Answer not available'}</b>${answer?' — '+esc(q.explanation):' — this source item has no printed answer/options and is shown for reference only.'}${q.shortcut?`<div class="shortcut">Shortcut: ${esc(q.shortcut)}</div>`:''}</div>
      <div class="btn-row" style="margin-top:12px">
        ${q.quiz_ready!==false && !q.duplicate_of?'<button class="btn small" id="practiceTopic">Practice this topic</button>':''}
        <a class="btn small ghost" href="#/practice">All practice</a>
      </div>
    </div>`;
  const topicBtn=document.getElementById('practiceTopic');
  if(topicBtn) topicBtn.addEventListener('click',()=>{
    pf.section=q.section; pf.topic=q.topic; pf.q=''; shown=30; expanded.clear(); navigate('#/practice');
  });
}

/* ---------------- PYQ / revision / planner / resources ---------------- */
function docCard(icon,title,path,desc){
  return `<div class="card"><span class="card-icon">${icon}</span><h3>${title}</h3><p>${desc}</p><a class="btn secondary small" href="#/doc/${encodeURIComponent(path)}">Open document →</a></div>`;
}
function renderPYQ(){
  const pyq=META.pyq||{};
  const byYear=pyq.byYear||{};
  const byOrigin=META_COUNTS.byOrigin||{};
  const verified=count('verifiedPyq',byOrigin['pyq-apti4all']||0);
  const memory=pyq.memoryBased||0;
  const cracku=byOrigin['pdf-cracku']||0;
  const sibm=byOrigin['third-party-mock']||0;
  const attached=byOrigin['pdf-attached']||0;
  const rows=[
    {source:'Official SIU', year:'—', count:0, status:'No downloadable paper verified', where:'—', cls:'unverified'},
    {source:'Apti4All', year:'2022', count:byYear['2022']||0, status:'Verified third-party', where:'Mock 26', cls:'pyq', href:'#/mock/26'},
    {source:'Apti4All', year:'2023', count:byYear['2023']||0, status:'Memory-based third-party', where:'Mocks 27–29', cls:'memory', href:'#/mock/27'},
    {source:'Apti4All', year:'2024', count:byYear['2024']||0, status:'Verified third-party', where:'Mock 25', cls:'pyq', href:'#/mock/25'},
    {source:'Cracku PDFs', year:'2022–24', count:cracku, status:'Unverified third-party', where:'Mocks 21–23', cls:'pdf', href:'#/mock/21'},
    {source:'SIBM Pune', year:'Mock', count:sibm, status:'Mock, not a PYQ', where:'Mock 24', cls:'mock', href:'#/mock/24'},
    {source:'Attached PDFs', year:'2020–25', count:attached, status:'Unverified / memory-based', where:'Mocks 30–37', cls:'pdf', href:'#/mock/30'}
  ];
  view.innerHTML=`<div class="eyebrow">Provenance first</div><h1>Previous Year Questions</h1>
   <div class="alert"><b>Official SIU papers verified: 0.</b> SIU does not publish downloadable previous-year papers. The workspace does contain <b>${verified} verified third-party PYQs</b> from Apti4All — 2023 is memory-based — plus clearly labelled PDF sets. Nothing is presented as an official paper unless it is one.</div>
   <div class="grid cols-4" style="margin-bottom:20px">
     <div class="stat"><b>${verified}</b><span>Verified third-party PYQs</span></div>
     <div class="stat"><b>${memory}</b><span>Apti4All memory-based</span></div>
     <div class="stat"><b>${cracku}</b><span>Cracku PDF questions</span></div>
     <div class="stat"><b>${attached}</b><span>Attached PDF questions</span></div>
   </div>
   <h2>Source and confidence</h2>
   <div class="card table-wrap"><table class="data-table"><thead><tr><th>Source</th><th>Year</th><th>Questions</th><th>Status</th><th>Where</th></tr></thead><tbody>
   ${rows.map(r=>`<tr><td>${esc(r.source)}</td><td>${esc(r.year)}</td><td>${r.count}</td><td><span class="badge ${r.cls}">${esc(r.status)}</span></td><td>${r.href?`<a href="${r.href}">${esc(r.where)}</a>`:esc(r.where)}</td></tr>`).join('')}
   </tbody></table></div>
   <p class="small-copy">Some PDF-derived questions have no printed options or answer key. They stay in their paper documents but are excluded from timed quizzes. That is why a paper may show more questions than its timed set.</p>
   <h2>Repository documents</h2>
   <div class="grid cols-2">
     ${docCard('📘','PYQ repository rules','04_Previous_Year_Questions/README.md','Labels, admission rules and copyright guidance.')}
     ${docCard('📈','PYQ analysis','04_Previous_Year_Questions/PYQ_Analysis.md','Evidence-aware trends — no invented statistics.')}
     ${docCard('✅','Verified intake template','04_Previous_Year_Questions/Verified_PYQs/README.md','The exact fields every admitted question needs.')}
     ${docCard('🔬','Reconstructed / unverified','04_Previous_Year_Questions/Reconstructed_and_Unverified/README.md','Why this folder is deliberately empty.')}
     ${docCard('🗂️','Topic-wise filing','04_Previous_Year_Questions/Topic_Wise_PYQs/README.md','Taxonomy and index format for future questions.')}
     ${docCard('🔗','Source & citation log','09_Resources/Source_and_Citation_Log.md','Every official source with access date and reliability.')}
   </div>`;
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
    ${docCard('📈','Mock score tracker','06_Mock_Tests/Mock_Score_Tracker.csv','View in the portal or download as CSV for Excel / Numbers.')}
    ${docCard('📝','Daily study tracker','08_Study_Planner/Daily_Study_Tracker.csv','Date, topic, time, attempts and accuracy — view or download.')}
    ${docCard('🎯','Weak-area tracker','08_Study_Planner/Weak_Areas_Tracker.csv','Tag concept, silly, time or guess errors — view or download.')}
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
function parseCsv(src){
  const rows=[]; let row=[], cell='', quoted=false;
  for(let i=0;i<src.length;i++){
    const c=src[i];
    if(quoted){
      if(c==='"'){
        if(src[i+1]==='"'){ cell+='"'; i++; } else quoted=false;
      } else cell+=c;
    } else if(c==='"'){ quoted=true; }
    else if(c===','){ row.push(cell); cell=''; }
    else if(c==='\n'){ row.push(cell); rows.push(row); row=[]; cell=''; }
    else if(c!=='\r'){ cell+=c; }
  }
  if(cell.length||row.length){ row.push(cell); rows.push(row); }
  return rows.filter(r=>r.some(c=>c.trim()!==''));
}
function csvToHtml(src){
  const rows=parseCsv(src);
  if(!rows.length) return '<p class="empty">This CSV is empty.</p>';
  const head=rows[0], body=rows.slice(1);
  return `<div class="table-wrap"><table class="data-table csv-table"><thead><tr>${head.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${body.map(r=>`<tr>${head.map((_,i)=>`<td>${esc(r[i]||'')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function renderDoc(path){
  if(!DOCS[path]){
    view.innerHTML=`<div class="empty">Document not found: ${esc(path)}<br><a href="#/">Back to dashboard</a></div>`; return;
  }
  const isCsv=/\.csv$/i.test(path);
  const groups={};
  Object.keys(DOCS).sort().forEach(p=>{
    const g=p.split('/')[0]||'(root)'; (groups[g]=groups[g]||[]).push(p);
  });
  const options=Object.keys(groups).sort().map(g=>`<optgroup label="${esc(g)}">${groups[g].map(p=>`<option value="${esc(p)}" ${p===path?'selected':''}>${esc(p)}</option>`).join('')}</optgroup>`).join('');
  view.innerHTML=`${isCsv?`<div class="eyebrow">CSV tracker</div><h1>${esc(path.split('/').pop())}</h1>`:''}
    <div class="doc-toolbar">
      <button class="btn ghost small" id="backBtn">← Back</button>
      <select class="doc-select" id="docSelect">${options}</select>
      <a class="btn secondary small" href="../${esc(path)}" download>${isCsv?'Download CSV':'Open file'}</a>
    </div>
    <div class="crumb">${esc(sectionPath(path))} / ${esc(path.split('/').pop())}</div>
    <article class="reader">${isCsv?csvToHtml(DOCS[path]):mdToHtml(DOCS[path], path)}</article>`;
  document.getElementById('backBtn').addEventListener('click',()=>history.length>1?history.back():navigate('#/'));
  document.getElementById('docSelect').addEventListener('change',e=>navigate('#/doc/'+encodeURIComponent(e.target.value)));
}

/* ---------------- search ---------------- */
function renderSearch(q){
  if(!q){ view.innerHTML='<div class="empty">Type something in the search box above.</div>'; return; }
  const needle=q.toLowerCase();
  const docsAll=Object.keys(DOCS).filter(p=>p.toLowerCase().includes(needle)||DOCS[p].toLowerCase().includes(needle));
  const qsAll=practicePool().filter(x=>((x.stem||'')+' '+x.topic+' '+(x.options||[]).join(' ')).toLowerCase().includes(needle));
  const docs=docsAll.slice(0,25);
  const qs=qsAll.slice(0,25);
  const hl=(s)=>esc(s).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'ig'),m=>'<mark>'+m+'</mark>');
  view.innerHTML=`<div class="eyebrow">Search results</div><h1>“${esc(q)}”</h1>
    <h2>Study notes (${docsAll.length}${docsAll.length>25?' · showing 25':''})</h2>
    ${docs.map(p=>{const idx=DOCS[p].toLowerCase().indexOf(needle); const sn=DOCS[p].slice(Math.max(0,idx-70),idx+140).replace(/\n/g,' ');
      return `<div class="result"><a href="#/doc/${encodeURIComponent(p)}"><b>${hl(p)}</b></a><div class="path">${hl(sn)}…</div></div>`;}).join('')||'<div class="empty">No notes matched.</div>'}
    <h2>Questions (${qsAll.length}${qsAll.length>25?' · showing 25':''})</h2>
    ${qs.map(x=>`<div class="result"><a href="#/question/${encodeURIComponent(x.id)}"><span class="q-id">${x.id}</span> ${hl((x.stem||'').slice(0,180))}…</a><div class="path">${esc(x.topic)} · ${esc(x.difficulty)}</div></div>`).join('')||'<div class="empty">No questions matched.</div>'}`;
}

/* ---------------- quiz engine ---------------- */
function stopTimer(){ if(timerHandle){ clearInterval(timerHandle); timerHandle=null; } }
function activeRemaining(){ return quiz ? Math.max(0,Math.round((quiz.endAt-Date.now())/1000)) : 0; }
function updateActiveBar(){
  const bar=document.getElementById('activeBar');
  if(!bar) return;
  if(!quiz){ bar.hidden=true; document.body.classList.remove('has-active'); return; }
  bar.hidden=false; document.body.classList.add('has-active');
  const label=document.getElementById('activeLabel');
  const timer=document.getElementById('activeTimer');
  const info=document.getElementById('activeCount');
  if(label) label.textContent=quiz.label;
  if(timer) timer.textContent=fmtTime(activeRemaining());
  if(info) info.textContent=`${Object.keys(quiz.answers||{}).length}/${quiz.ids.length} answered`;
}
function startGlobalTimer(){
  stopTimer();
  timerHandle=setInterval(tickTimer,1000);
  tickTimer();
}
function startQuiz(ids,label,minutes,kind){
  const mockMatch=(label||'').match(/^Mock\s+(\d+)/);
  if(kind==='mock' && mockMatch && mockMeta(mockMatch[1]).archived){
    toast('That original mock is archived; use an active PYQ/PDF set.');
    return;
  }
  ids=(ids||[]).filter(id=>{ const q=BY_ID.get(id); return q && q.quiz_ready!==false; });
  if(!ids.length) return toast('No quiz-ready questions available.');
  stopTimer();
  minutes=Math.max(1,Number(minutes)||Math.max(3,ids.length));
  quiz={version:1, ids:ids.slice(), label:label, kind:kind||(/^Mock\s+\d+/.test(label)?'mock':'practice'),
    index:0, answers:{}, flagged:{}, endAt:Date.now()+minutes*60000, remaining:minutes*60,
    started:Date.now(), minutes:minutes};
  prog.seen=prog.seen||{}; ids.forEach(id=>prog.seen[id]=true); saveProgress();
  saveActiveQuiz(); startGlobalTimer(); updateActiveBar();
  navigate('#/quiz');
  toast(`Started ${label} — ${minutes} minutes.`);
}
function tickTimer(){
  if(!quiz){ updateActiveBar(); return; }
  quiz.remaining=activeRemaining();
  const el=document.getElementById('timer');
  if(el){ el.textContent=fmtTime(quiz.remaining); el.classList.toggle('danger', quiz.remaining<300); }
  updateActiveBar();
  if(quiz.remaining<=0) finishQuiz(true);
}
function requestSubmit(){
  if(!quiz) return;
  if(activeRemaining()<=0) return finishQuiz(true);
  const answered=Object.keys(quiz.answers||{}).length;
  const flagged=Object.values(quiz.flagged||{}).filter(Boolean).length;
  const blank=quiz.ids.length-answered;
  const dlg=document.getElementById('submitDialog');
  if(dlg && dlg.open) return;
  if(dlg && typeof dlg.showModal==='function'){
    const summary=document.getElementById('submitSummary');
    if(summary) summary.innerHTML=`<b>${answered}</b> answered · <b>${flagged}</b> flagged · <b>${blank}</b> blank`;
    dlg.showModal();
  } else if(confirm(`Submit ${quiz.label}?\n\n${answered} answered · ${flagged} flagged · ${blank} blank`)){
    finishQuiz(false);
  }
}
function renderQuiz(){
  if(!quiz){
    const saved=loadActiveQuiz();
    if(saved && saved.endAt>Date.now()){ quiz=saved; startGlobalTimer(); }
  }
  if(!quiz){ view.innerHTML='<div class="empty">No active quiz. <a href="#/mocks">Choose a mock</a> or <a href="#/practice">start a practice set</a>.</div>'; return; }
  const q=BY_ID.get(quiz.ids[quiz.index]);
  if(!q){ view.innerHTML='<div class="empty">Question unavailable.</div>'; return; }
  const n=quiz.ids.length, idx=quiz.index;
  const remaining=activeRemaining();
  if(remaining<=0){ finishQuiz(true); return; }
  const nav=quiz.ids.map((id,k)=>`<button class="${quiz.answers[id]!==undefined?'answered':''} ${quiz.flagged[id]?'flagged':''} ${k===idx?'current':''}" data-jump="${k}">${k+1}</button>`).join('');
  view.innerHTML=`<div class="eyebrow">Timed test · +1 / −0.25</div>
   <h1>${esc(quiz.label)}</h1>
   <div class="quiz-shell">
    <div class="quiz-card">
      <div class="quiz-head"><div><b>Question ${idx+1} of ${n}</b> · ${esc(q.topic)} ${originBadge(q)} ${badge(q.difficulty)}</div><div class="timer ${remaining<300?'danger':''}" id="timer">${fmtTime(remaining)}</div></div>
      <div class="qnav">${nav}</div>
      <div class="q-stem">${esc(q.stem)}</div>
      ${questionImage(q)}
      <div class="quiz-options">${q.options.map((o,k)=>`<button class="quiz-opt ${quiz.answers[q.id]===k?'selected':''}" data-opt="${k}">${esc(o)}${optionImage(q,k)}</button>`).join('')}</div>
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
    prog.answers[q.id]=q.options[+b.dataset.opt].charAt(1);
    saveProgress(); saveActiveQuiz(); updateActiveBar(); renderQuiz();
  }));
  view.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click',()=>{quiz.index=+b.dataset.jump;saveActiveQuiz();renderQuiz();}));
  document.getElementById('prevQ').addEventListener('click',()=>{if(quiz.index>0){quiz.index--;saveActiveQuiz();renderQuiz();}});
  document.getElementById('nextQ').addEventListener('click',()=>{if(quiz.index<quiz.ids.length-1){quiz.index++;saveActiveQuiz();renderQuiz();}});
  document.getElementById('flagQ').addEventListener('click',()=>{quiz.flagged[q.id]=!quiz.flagged[q.id];saveActiveQuiz();updateActiveBar();renderQuiz();});
  document.getElementById('submitQ').addEventListener('click',requestSubmit);
  document.getElementById('submitSide').addEventListener('click',requestSubmit);
  updateActiveBar();
}
function finishQuiz(auto, opts){
  if(!quiz) return null;
  const dlg=document.getElementById('submitDialog');
  if(dlg && dlg.open && dlg.close) dlg.close();
  stopTimer();
  const active=quiz;
  const rows=active.ids.map(id=>{
    const q=BY_ID.get(id); if(!q) return null;
    const a=active.answers[id];
    return {id:id,a:a,ok:a===q.answer};
  }).filter(Boolean);
  let correct=0,wrong=0,blank=0;
  const sectionStats={};
  rows.forEach(row=>{
    const q=BY_ID.get(row.id); const sec=q.section||'Unknown';
    sectionStats[sec]=sectionStats[sec]||{correct:0,wrong:0,blank:0};
    if(row.a===undefined){blank++;sectionStats[sec].blank++;}
    else if(row.ok){correct++;sectionStats[sec].correct++;}
    else {wrong++;sectionStats[sec].wrong++;}
  });
  const score=Math.round((correct-wrong*0.25)*100)/100;
  const attempt={
    id:'att_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7),
    label:active.label, kind:active.kind||'practice',
    at:new Date().toISOString(), date:new Date().toLocaleDateString('en-IN'),
    startedAt:active.started, finishedAt:Date.now(),
    score, total:active.ids.length, correct, wrong, blank,
    accuracy:correct+wrong?Math.round(correct/(correct+wrong)*100):0,
    rows, sectionStats, auto:!!auto,
    flagged:Object.keys(active.flagged||{}).filter(id=>active.flagged[id])
  };
  prog.attempts=prog.attempts||[]; prog.attempts.push(attempt);
  if(prog.attempts.length>200) prog.attempts=prog.attempts.slice(-200);
  if(attempt.kind==='daily'){
    const day=localDateKey(new Date(attempt.finishedAt));
    const prev=(prog.dailyHistory||{})[day];
    prog.dailyHistory=prog.dailyHistory||{};
    prog.dailyHistory[day]={
      date:day, attemptId:attempt.id, score:attempt.score, total:attempt.total, at:attempt.at,
      best:prev?Math.max(Number(prev.best)||0,attempt.score):attempt.score
    };
  }
  lastResult=attempt;
  saveProgress(); updateProgressNote(); clearActiveQuiz(); quiz=null; updateActiveBar(); updateHistoryNav(); updateMistakeNav();
  if(!opts || opts.navigate!==false) navigate('#/result/'+encodeURIComponent(attempt.id));
  return attempt;
}
function restoreActiveQuiz(){
  const saved=loadActiveQuiz();
  if(!saved) return;
  if(!Array.isArray(saved.ids) || !saved.ids.length){ clearActiveQuiz(); return; }
  if(saved.endAt<=Date.now()){
    quiz=saved;
    const attempt=finishQuiz(true,{navigate:false});
    if(attempt){
      pendingResultId=attempt.id;
      toast('A timed attempt was auto-submitted while the portal was closed.');
    }
  } else {
    quiz=saved;
    startGlobalTimer();
  }
}
function renderResult(id){
  let r = id ? (prog.attempts||[]).find(a=>a.id===id) : lastResult;
  if(!r && lastResult && (!id || lastResult.id===id)) r=lastResult;
  if(!r){
    view.innerHTML=`<div class="empty">Result not found. <a href="#/history">Open Progress</a> or <a href="#/mocks">take a mock</a>.</div>`; return;
  }
  if(resultFilterId!==r.id){ resultFilter='all'; resultFilterId=r.id; }
  const rows=(r.rows||[]).map((row,idx)=>{
    const q=BY_ID.get(row.id);
    return q?{q:q,a:row.a,ok:row.ok,no:idx+1}:null;
  }).filter(Boolean);
  const removedRows=(r.rows||[]).length-rows.length;
  const flaggedIds=new Set(Array.isArray(r.flagged)?r.flagged:[]);
  const answeredRows=rows.filter(row=>row.a!==undefined);
  const filterCounts={
    all: rows.length,
    attempted: answeredRows.length,
    unattempted: rows.length-answeredRows.length,
    correct: rows.filter(row=>row.ok).length,
    incorrect: answeredRows.filter(row=>!row.ok).length,
    flagged: rows.filter(row=>flaggedIds.has(row.q.id)).length
  };
  const resultFilters=[
    {key:'all', label:'All'},
    {key:'attempted', label:'Attempted'},
    {key:'unattempted', label:'Unattempted'},
    {key:'correct', label:'Correct'},
    {key:'incorrect', label:'Incorrect'},
    {key:'flagged', label:'Flagged'}
  ];
  const filteredRows=rows.filter(row=>{
    if(resultFilter==='attempted') return row.a!==undefined;
    if(resultFilter==='unattempted') return row.a===undefined;
    if(resultFilter==='correct') return row.ok;
    if(resultFilter==='incorrect') return row.a!==undefined && !row.ok;
    if(resultFilter==='flagged') return flaggedIds.has(row.q.id);
    return true;
  });
  const sectionStats=Object.assign({},r.sectionStats||{});
  if(!Object.keys(sectionStats).length){
    rows.forEach(row=>{
      const sec=row.q.section||'Unknown';
      sectionStats[sec]=sectionStats[sec]||{correct:0,wrong:0,blank:0};
      if(row.a===undefined) sectionStats[sec].blank++;
      else if(row.ok) sectionStats[sec].correct++;
      else sectionStats[sec].wrong++;
    });
  }
  const sectionRows=Object.keys(SECTION_LABEL).map(sec=>{
    const agg=sectionStats[sec]; if(!agg) return null;
    const attempted=agg.correct+agg.wrong;
    return {sec,agg,accuracy:attempted?Math.round(agg.correct/attempted*100):0};
  }).filter(Boolean);
  const score=Number(r.score||0);
  view.innerHTML=`<div class="eyebrow">${r.auto?'Time up — auto submitted':'Test submitted'}</div><h1>${esc(r.label)} — Results</h1>
   <div class="card">
    <div class="result-score">${score.toFixed(2)} <span style="font-size:16px;color:var(--muted)">/ ${Number(r.total)||rows.length}</span></div>
    <div class="result-grid">
      <div class="stat"><b>${Number(r.correct)||0}</b><span>Correct (+1)</span></div>
      <div class="stat"><b>${Number(r.wrong)||0}</b><span>Wrong (−0.25)</span></div>
      <div class="stat"><b>${Number(r.blank)||0}</b><span>Unattempted</span></div>
      <div class="stat"><b>${Number(r.accuracy)||0}%</b><span>Accuracy</span></div>
    </div>
    <div class="btn-row"><button class="btn" id="again">Retake</button><a class="btn ghost" href="#/history">Progress</a><button class="btn ghost" data-go="#/mocks">All mocks</button><button class="btn ghost" data-go="#/practice">Practice bank</button></div>
   </div>
   ${removedRows?`<div class="alert small-alert" style="margin-top:14px"><b>${removedRows} question${removedRows===1?' was':'s were'} removed from the bank.</b> This attempt was taken before the cleanup, so those items no longer appear in the review. The recorded score is unchanged.</div>`:''}
   ${sectionRows.length?`<h2>Section breakdown</h2><div class="card">${sectionRows.map(row=>`
     <div class="bar-row"><div class="bar-label"><span>${esc(SECTION_LABEL[row.sec]||row.sec)}</span><b>${row.accuracy}%</b></div>
     <div class="progress-track"><div class="progress-fill" style="width:${row.accuracy}%"></div></div>
     <div class="bar-note">${row.agg.correct} correct · ${row.agg.wrong} wrong · ${row.agg.blank} blank</div></div>`).join('')}</div>`:''}
   ${rows.length?`<h2>Review every question <span class="badge">${filteredRows.length} of ${rows.length}</span></h2>
   <div class="filters">
     ${resultFilters.map(f=>`<button class="btn small ${resultFilter===f.key?'':'ghost'}" data-rfilter="${f.key}">${f.label} (${filterCounts[f.key]})</button>`).join('')}
   </div>
   ${filteredRows.length?filteredRows.map(row=>{const q=row.q; const ok=row.ok; const blank=row.a===undefined;
     return `<div class="q-item"><div class="q-meta"><span class="q-id">Q${row.no} · ${q.id}</span><span>${esc(q.topic)}</span>${badge(q.difficulty)}<span class="badge ${ok?'official':'unverified'}">${blank?'blank':ok?'correct':'wrong'}</span>${flaggedIds.has(q.id)?'<span class="badge moderate">flagged</span>':''}</div>
      <div class="q-stem">${esc(q.stem)}</div>
      ${questionImage(q)}
      <ul class="opts">${q.options.map((o,i)=>`<li class="${i===q.answer?'correct':(i===row.a?'wrong':'')}">${esc(o)}${optionImage(q,i)}</li>`).join('')}</ul>
      <div class="answer-box"><b>Answer: ${esc(q.options[q.answer]||'unavailable')}</b> — ${esc(q.explanation)}${q.shortcut?`<div class="shortcut">Shortcut: ${esc(q.shortcut)}</div>`:''}</div>
     </div>`;}).join(''):'<div class="empty">No questions match this filter.</div>'}`
   :`<div class="alert" style="margin-top:20px"><b>${removedRows?'No questions available for review.':'No detailed review for this attempt.'}</b> ${removedRows?'All questions in this attempt were removed from the runtime bank.':'It was stored by an older version of the portal. Future attempts will keep the full question review.'}</div>`}`;
  view.querySelectorAll('[data-rfilter]').forEach(b=>b.addEventListener('click',()=>{
    resultFilter=b.dataset.rfilter;
    renderResult(r.id);
  }));
  bindGo();
  document.getElementById('again').addEventListener('click',()=>{
    const match=(r.label||'').match(/^Mock\s+(\d+)/);
    if(match && MOCKS[match[1]] && !mockMeta(match[1]).archived){
      startQuiz(MOCKS[match[1]], 'Mock '+match[1], mockMinutes(match[1]), 'mock');
    } else if(rows.length){
      startQuiz(rows.map(x=>x.q.id), r.label, Math.max(5,rows.length), 'practice');
    } else {
      toast('This legacy attempt has no stored question list to retake.');
    }
  });
}
function updateHistoryNav(){
  const el=document.getElementById('nav-history');
  if(el) el.textContent=String((prog.attempts||[]).length);
}
function renderHistory(){
  const attempts=(prog.attempts||[]).slice().reverse();
  if(!attempts.length){
    view.innerHTML=`<div class="empty"><h1>No attempts yet</h1><p>Take a mock or a practice set to unlock progress analysis.</p><div class="btn-row" style="justify-content:center"><a class="btn" href="#/mocks">Take a mock</a><a class="btn ghost" href="#/practice">Practice bank</a></div></div>`;
    return;
  }
  const scored=attempts.filter(a=>Number.isFinite(Number(a.score)) && Number(a.total)>0);
  const fullScored=scored.filter(a=>Number(a.total)>=60);
  const bestFull=fullScored.length?Math.max(...fullScored.map(a=>Math.max(0,Number(a.score)/Number(a.total)*100))):null;
  const fullCount=attempts.filter(a=>Number(a.total)>=60).length;
  const accs=attempts.map(a=>Number(a.accuracy)).filter(n=>Number.isFinite(n));
  const avgAcc=accs.length?Math.round(accs.reduce((x,y)=>x+y,0)/accs.length):0;
  const {sectionAgg,topicAgg}=aggregateAttemptStats();
  const weak=weakTopicsFrom(topicAgg);
  const unresolvedCount=unresolvedMistakes().length;
  const sectionRows=Object.keys(SECTION_LABEL).map(sec=>{
    const agg=sectionAgg[sec]||{correct:0,wrong:0,blank:0,total:0};
    const attempted=agg.correct+agg.wrong;
    const accuracy=attempted?Math.round(agg.correct/attempted*100):0;
    return {sec,agg,accuracy,attempted};
  }).filter(x=>x.attempted>0);
  view.innerHTML=`<div class="eyebrow">Your performance</div><h1>Progress</h1>
   <p class="subtitle">Every finished attempt is stored in this browser. Export a backup regularly.</p>
   <div class="grid cols-4" style="margin-bottom:22px">
     <div class="stat"><b>${attempts.length}</b><span>Attempts</span></div>
     <div class="stat"><b>${bestFull===null?'—':Math.round(bestFull)+'%'}</b><span>Best full mock</span></div>
     <div class="stat"><b>${avgAcc}%</b><span>Average accuracy</span></div>
     <div class="stat"><b>${fullCount}</b><span>Full-length attempts</span></div>
   </div>
   <div class="btn-row" style="margin-bottom:14px"><a class="btn secondary" href="#/mistakes">Mistake notebook (${unresolvedCount})</a><a class="btn ghost" href="#/mocks">Take another mock</a></div>
   ${sectionRows.length?`<h2>Section accuracy</h2><div class="card">${sectionRows.map(row=>`
     <div class="bar-row"><div class="bar-label"><span>${esc(SECTION_LABEL[row.sec]||row.sec)}</span><b>${row.accuracy}%</b></div>
     <div class="progress-track"><div class="progress-fill" style="width:${row.accuracy}%"></div></div>
     <div class="bar-note">${row.agg.correct} correct · ${row.agg.wrong} wrong · ${row.agg.blank} blank</div></div>`).join('')}</div>`:''}
   ${weak.length?`<h2>Weakest topics</h2>
     <div class="card"><div class="weak-list">${weak.map(w=>`<div class="weak-row"><div><b>${esc(w.topic)}</b><span>${w.answered} answered · ${w.total} in sets</span></div><div class="weak-right"><span class="badge ${w.accuracy<50?'difficult':w.accuracy<75?'moderate':'easy'}">${w.accuracy}%</span><button class="btn small ghost" data-topic="${esc(w.topic)}">Practice</button></div></div>`).join('')}</div>
     <div class="btn-row" style="margin-top:12px"><button class="btn" id="weakSet">Practice weakest 20</button></div></div>`:''}
   <h2>Attempt history</h2>
   <div class="card table-wrap"><table class="data-table history-table"><thead><tr><th>Date</th><th>Test</th><th>Type</th><th>Score</th><th>Accuracy</th><th></th></tr></thead><tbody>
   ${attempts.map(a=>`<tr><td>${esc(a.date||(a.at||'').slice(0,10))}</td><td>${esc(a.label)}</td><td><span class="badge ${a.kind==='mock'?'official':''}">${esc(a.kind||'practice')}</span></td><td>${Number(a.score||0).toFixed(2)} / ${Number(a.total)||0}</td><td>${Number(a.accuracy)||0}%</td><td><a href="#/result/${encodeURIComponent(a.id)}">Review →</a></td></tr>`).join('')}
   </tbody></table></div>`;
  view.querySelectorAll('[data-topic]').forEach(b=>b.addEventListener('click',()=>{
    pf.section='All'; pf.topic=b.dataset.topic; pf.q=''; shown=30; expanded.clear(); navigate('#/practice');
  }));
  const weakBtn=document.getElementById('weakSet');
  if(weakBtn) weakBtn.addEventListener('click',()=>startWeakPractice(weak.map(w=>w.topic)));
}
function renderMistakes(){
  const all=mistakeEntries();
  const unresolved=all.filter(e=>!e.isResolved);
  const resolved=all.filter(e=>e.isResolved);
  const list=mistakeFilter==='resolved'?resolved:(mistakeFilter==='all'?all:unresolved);
  if(!all.length){
    view.innerHTML=`<div class="empty"><h1>No mistakes recorded yet</h1><p>Wrong, blank and flagged questions from finished attempts appear here. Older attempts only stored a score, so they cannot be listed.</p><div class="btn-row" style="justify-content:center"><a class="btn" href="#/mocks">Take a mock</a><a class="btn ghost" href="#/practice">Practice bank</a></div></div>`;
    return;
  }
  const tabs=[
    {key:'unresolved', label:`Unresolved (${unresolved.length})`},
    {key:'resolved', label:`Resolved (${resolved.length})`},
    {key:'all', label:`All (${all.length})`}
  ];
  view.innerHTML=`<div class="eyebrow">Review loop</div><h1>Mistake Notebook</h1>
   <p class="subtitle">Wrong, blank and flagged questions from your finished attempts. Mark a question resolved only when you can explain the mistake.</p>
   <div class="grid cols-3" style="margin-bottom:18px">
     <div class="stat"><b>${unresolved.length}</b><span>Unresolved</span></div>
     <div class="stat"><b>${resolved.length}</b><span>Resolved</span></div>
     <div class="stat"><b>${all.length}</b><span>Unique questions</span></div>
   </div>
   <div class="btn-row" style="margin-bottom:12px">
     ${tabs.map(t=>`<button class="btn small ${mistakeFilter===t.key?'':'ghost'}" data-mfilter="${t.key}">${t.label}</button>`).join('')}
   </div>
   <div class="btn-row" style="margin-bottom:14px">
     <button class="btn" id="retryMistakes" ${unresolved.length?'':'disabled'}>Retry unresolved (${Math.min(20,unresolved.length)})</button>
     <a class="btn ghost" href="#/history">Progress</a>
   </div>
   ${list.length?list.map(e=>{
     const reasons=[
       e.wrong?`<span class="badge difficult">wrong ×${e.wrong}</span>`:'',
       e.blank?`<span class="badge moderate">blank ×${e.blank}</span>`:'',
       e.flagged?`<span class="badge memory">flagged ×${e.flagged}</span>`:''
     ].join('');
     return `<div class="mistake-row ${e.isResolved?'resolved':''}">
       <div class="q-meta"><span class="q-id">${esc(e.id)}</span><span>${esc(SECTION_LABEL[e.q.section]||e.q.section)}</span><span>${esc(e.q.topic)}</span>${originBadge(e.q)}${badge(e.q.difficulty)}${reasons}</div>
       <div class="q-stem">${esc((e.q.stem||'').slice(0,260))}${(e.q.stem||'').length>260?'…':''}</div>
       <div class="mistake-foot"><span>Last seen: <b>${esc(e.lastLabel)}</b> · ${formatWhen(e.lastAt)}</span>
         <div class="btn-row"><a class="btn small ghost" href="#/question/${encodeURIComponent(e.id)}">Review</a>
         <button class="btn small ${e.isResolved?'ghost':'secondary'}" data-resolve="${esc(e.id)}">${e.isResolved?'Unresolve':'Mark resolved'}</button></div></div>
     </div>`;
   }).join(''):`<div class="empty">${mistakeFilter==='resolved'?'No resolved questions yet.':'Nothing in this filter.'}</div>`}`;
  view.querySelectorAll('[data-mfilter]').forEach(b=>b.addEventListener('click',()=>{
    mistakeFilter=b.dataset.mfilter; renderMistakes();
  }));
  view.querySelectorAll('[data-resolve]').forEach(b=>b.addEventListener('click',()=>{
    const id=b.dataset.resolve;
    if(prog.resolved[id]) delete prog.resolved[id];
    else prog.resolved[id]=new Date().toISOString();
    saveProgress(); updateMistakeNav(); renderMistakes();
    toast(prog.resolved[id]?'Marked resolved.':'Returned to unresolved.');
  }));
  const retry=document.getElementById('retryMistakes');
  if(retry) retry.addEventListener('click',()=>{
    const ids=unresolved.slice(0,20).map(e=>e.id);
    if(!ids.length) return toast('No unresolved mistakes.');
    startQuiz(ids,'Mistakes · '+ids.length+' Q',Math.max(5,ids.length),'practice');
  });
}
function startWeakPractice(topics){
  const set=new Set(topics);
  const pool=practicePool().filter(q=>set.has(q.topic));
  const unseen=pool.filter(q=>!prog.answers[q.id]);
  const seen=pool.filter(q=>prog.answers[q.id]);
  const shuffle=arr=>{for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;};
  const ids=shuffle(unseen).concat(shuffle(seen)).slice(0,20).map(q=>q.id);
  if(ids.length<2) return toast('Not enough questions in those topics yet. Try another set first.');
  startQuiz(ids,'Weak areas · '+ids.length+' Q',ids.length,'practice');
}

/* ---------------- boot ---------------- */
document.getElementById('nav-material').textContent=String(Object.keys(DOCS).length);
document.getElementById('nav-mocks').textContent=String(activeMockIds().length);
document.getElementById('nav-practice').textContent=count('uniquePractice',practicePool().length).toLocaleString();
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
  if(!confirm('Clear all quiz attempts, question progress and any active attempt stored in this browser?')) return;
  stopTimer(); quiz=null; lastResult=null; pendingResultId=null; clearActiveQuiz();
  prog={schemaVersion:SCHEMA_VERSION,seen:{},answers:{},flagged:{},attempts:[],resolved:{},dailyHistory:{}};
  saveProgress(); applyTheme(); updateProgressNote(); updateHistoryNav(); updateMistakeNav(); updateActiveBar(); toast('Progress reset.'); route();
});
document.getElementById('activeResume').addEventListener('click',()=>navigate('#/quiz'));
document.getElementById('activeSubmit').addEventListener('click',requestSubmit);
document.getElementById('cancelSubmit').addEventListener('click',()=>{
  const dlg=document.getElementById('submitDialog');
  if(dlg && dlg.close) dlg.close();
});
document.getElementById('confirmSubmit').addEventListener('click',()=>{
  const dlg=document.getElementById('submitDialog');
  if(dlg && dlg.close) dlg.close();
  finishQuiz(false);
});
window.addEventListener('beforeunload',e=>{
  if(quiz){ e.preventDefault(); e.returnValue=''; }
});
const startHash=location.hash;
applyTheme();
updateProgressNote();
updateHistoryNav();
updateMistakeNav();
restoreActiveQuiz();
route();
if(pendingResultId && (startHash==='' || startHash==='#/' || startHash==='#/quiz')){
  navigate('#/result/'+encodeURIComponent(pendingResultId));
}
})();
