import {SKILLS,mastery,forSkill,dayKey,dueItems} from '../ria/model.js';
import {independentMastery} from '../ria/stats.js';
import {activePlayer,load,meta} from '../wr-learning.js';
import {importAll,mainAppTotals} from '../ria/ingest.js';
export const CATALOG=Object.freeze({
 sound:{title:'Sound Code',path:'../sound-code/?today=1',minutes:7,skills:['decode']},
 vocab:{title:'Vocabulary workshop',path:'../daily-definitions/',minutes:5,skills:['vocab-context']},
 sentence:{title:'Sentence Decoder',path:'../sentence-decoder/',minutes:5,skills:['sentence-structure','who-did-what','punctuation','pronoun','sentence-meaning']},
 reading:{title:'Daily Comprehension',path:'../daily-comprehension/',minutes:5,skills:['literal-detail','main-idea','inference-q','sequence-q','picture-meaning','fact-guess','reason-cause']},
 reasoning:{title:'Reading Intelligence Academy',path:'../ria/',minutes:10,skills:['relation','reason-evidence','reason-assumption','reason-consequence','reason-condition','reason-contradiction','model-order','model-parts','predict','big-idea-written','author-claim','retell','transfer','recall']},
 reassess:{title:'Reassessment & retention',path:'../ria/',minutes:10,skills:[]}
});
const safeInt=v=>Number.isFinite(v)&&v>=0?Math.floor(v):0;
export function mergeEvidence(stored,imported){
 const by=new Map();
 for(const row of [...(Array.isArray(imported)?imported:[]),...(Array.isArray(stored)?stored:[])]) {
  if(!row||typeof row.id!=='string'||!Number.isFinite(row.at)||typeof row.skill!=='string')continue;
  // Stored canonical events win; on imported events explicit unknown assistance is never guessed.
  by.set(row.id,row);
 }
 return [...by.values()].sort((a,b)=>a.at-b.at).slice(-6000);
}
export function assess(events){
 return Object.entries(SKILLS).map(([key,def])=>{
  const rows=forSkill(events,key).slice(-200);
  const rate=independentMastery(rows);
  const m=mastery(rows);
  return {skill:key,label:def.label,status:m.status,n:rate.n,correct:rate.k,rate:rate.value===null?null:Math.round(rate.value),excluded:rate.excludedAssisted+rate.excludedUnknownHelp+rate.excludedRetries,observed:rows.length};
 });
}
const rank=(r)=>r.status==='needs review'?100:r.status==='mastered'?12:r.n>=3&&r.rate<75?90:r.status==='secure'?82:r.n>=3&&r.rate<85?75:r.status==='practising'&&r.n?60:r.observed>0?48:r.status==='not started'?25:12;
const why=(r)=>r.status==='needs review'?'Previously demonstrated skill needs a fresh check.':r.status==='secure'?'Good evidence; confirm on a different day without help.':r.n>=3&&r.rate<85?'Independent results show a useful practice target: '+r.correct+'/'+r.n+' correct.':r.n?'Build more independent evidence ('+r.correct+'/'+r.n+' correct so far).':r.observed?'Practice recorded, but not enough independent evidence to rate it.':'Not tested yet. Start with a short check.';
export function candidates(rows,m,today,grade=0,kingdom=null){
 const out=[];
 const due=dueItems({...m,schedule:Array.isArray(m?.schedule)?m.schedule:[]},today);
 if(due.length)out.push({id:'reassess',priority:120,status:'due',n:0,correct:0,title:CATALOG.reassess.title,minutes:10,path:CATALOG.reassess.path,focus:'Scheduled review',reason:due.length+' review, reassessment or transfer check(s) are due in the existing Reading Academy.'});
 if(!due.length&&kingdom?.due>0)out.push({id:'reassess',priority:110,status:'due',n:0,correct:0,title:'Kingdom word-power review',minutes:5,path:'../#/home',focus:'Due word powers',reason:kingdom.due+' word power(s) have an actual review or retry due in the Kingdom. Return to Adventure to start its next review.'});
 for(const [id,c] of Object.entries(CATALOG)){
  if(id==='reassess')continue;
  const r=rows.filter(x=>c.skills.includes(x.skill)).sort((a,b)=>rank(b)-rank(a)||b.n-a.n)[0];
  if(!r)continue;
  out.push({id,priority:rank(r),status:r.status,n:safeInt(r.n),correct:safeInt(r.correct),title:c.title,minutes:c.minutes,path:c.path,focus:r.label,reason:why(r)});
 }
 const initial=grade>=3?['reading','vocab','sentence','reasoning','sound']:['sound','reading','vocab','sentence','reasoning'];
 return out.sort((a,b)=>b.priority-a.priority||initial.indexOf(a.id)-initial.indexOf(b.id));
}
export function choose(rows,budget=20,order=null){
 budget=Math.max(5,Math.min(30,safeInt(budget)||20));
 const ids=new Set(rows.map(x=>x.id));const valid=Array.isArray(order)&&order.length===rows.length&&new Set(order).size===rows.length&&order.every(id=>ids.has(id));
 // AI can rank within priority bands, not skip an overdue or objectively weak skill.
 const ranked=valid?[...rows].sort((a,b)=>b.priority-a.priority||order.indexOf(a.id)-order.indexOf(b.id)):rows;
 const out=[];let used=0;for(const x of ranked){if(out.length===3)break;if(used+x.minutes>budget)continue;out.push(x);used+=x.minutes}
 return out;
}
export function aggregate(rows){return rows.map(({id,priority,status,n,correct})=>({id,priority,status,n,correct}));}
export function kingdomSummary(pid,now){try{const s=JSON.parse(localStorage.getItem('wr-kingdom-v1.'+pid)||'null');if(!s)return null;const vals=Object.values(s.days||{});const sum=k=>vals.reduce((n,d)=>n+safeInt(d?.[k]),0);const due=Object.values(s.words||{}).filter(w=>w&&((w.retry!=null)||(Number.isFinite(w.due)&&w.due<=now))).length;return {attempts:sum('tries'),right:sum('right'),spelling:sum('spells'),spelled:sum('spelled'),recall:sum('recall'),kept:sum('kept'),due}}catch{return null}}
export async function profilePlan(pid,now=Date.now()){
 if(!pid||pid==='guest')return null;
 const p=activePlayer();if(p.id!==pid)return null;
 let imported=[];let importUnavailable=false;try{imported=await importAll(pid)}catch{importUnavailable=true}
 // Recheck active identity after async reads so no previous account appears on a switched profile.
 if(activePlayer().id!==pid)return null;
 const events=mergeEvidence(load(pid).events,imported), m=meta(pid), rows=assess(events);let grade=0;try{grade=Number(JSON.parse(localStorage.getItem('wr-grade.'+pid)||'null')?.placedGrade)||0}catch{}const kingdom=kingdomSummary(pid,now);const all=candidates(rows,m,dayKey(now),grade,kingdom);
 let budget=20;try{budget=Number(localStorage.getItem('wr-today-budget.'+pid))||20}catch{}
 return {pid,rows,all,budget:Math.max(5,Math.min(30,budget)),missions:choose(all,budget),events:events.length,importUnavailable,totals:mainAppTotals(pid),kingdom};
}

// The browser session is the explicit opt-in. The token only authorizes aggregate ranking,
// never data reads, model chat, arbitrary instructions, or any other ChiokeAI service.
export function pairing(){try{return JSON.parse(sessionStorage.getItem('wr-commander-pair')||'null')}catch{return null}}
export function fingerprint(p){return p.pid+'|'+JSON.stringify(aggregate(p.all))+'|'+p.budget}
const pending=new Map();
export async function localModelOrder(p){
 const pair=pairing();if(!pair||!p||activePlayer().id!==p.pid)return null;
 const key=fingerprint(p), cacheKey='wr-commander-model.'+p.pid;
 try{const c=JSON.parse(sessionStorage.getItem(cacheKey)||'null');if(c?.key===key&&c?.until>Date.now())return c.order}catch{}
 if(pending.has(key))return pending.get(key);
 const task=(async()=>{
  const url=new URL(pair.url);
  if(url.protocol!=='https:'||url.pathname!=='/plan'||url.username||url.password||url.search||url.hash||!url.hostname.endsWith('.ts.net'))throw Error('Private Tailscale HTTPS endpoint required');
  const res=await fetch(url.href,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+pair.token},body:JSON.stringify({rows:aggregate(p.all),budget:p.budget}),signal:AbortSignal.timeout(25000),credentials:'omit',redirect:'error'});
  if(!res.ok)throw Error('Local AI temporarily unavailable ('+res.status+')');
  const d=await res.json();if(activePlayer().id!==p.pid||!pairing())return null;
  if(!Array.isArray(d.order)||d.order.length!==p.all.length||new Set(d.order).size!==p.all.length||d.order.some(id=>!p.all.some(a=>a.id===id)))throw Error('Invalid model recommendation');
  try{sessionStorage.setItem(cacheKey,JSON.stringify({key,order:d.order,until:Date.now()+300000}))}catch{}
  return d.order
 })();pending.set(key,task);
 try{return await task}finally{pending.delete(key)}
}
