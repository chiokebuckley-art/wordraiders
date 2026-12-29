import {scene,custom,extras} from './living-scenes.js';
import {livingVoice,stopAllStudy} from './wr-study-heart.js?v=2';
import {activePlayer} from './wr-learning.js';
const host=document.createElement('wr-living'),root=host.attachShadow({mode:'open'});
document.body.prepend(host);
root.innerHTML='<link rel="stylesheet" href="'+new URL('./living.css',import.meta.url)+'"><button id="launch" hidden>✦ Living Words</button><dialog aria-label="Living Words"></dialog>';
if(!document.querySelector('#root'))root.querySelector('#launch').className='docked';
const $=s=>root.querySelector(s),launch=$('#launch'),dialog=$('dialog');
const read=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const button=(id,name,on=false)=>'<button data-action="'+id+'" class="'+(on?'on':'')+'">'+esc(name)+'</button>';
const lower=s=>s.trim().toLowerCase(),pick=a=>a[Math.floor(Math.random()*a.length)];
const tabs=['Parts','Words','Battle','Dragon','Build'];
const levels=[0,25,100,250,500,1000],forms=['Dragon egg','Hatchling','Young dragon','Flying dragon','Armored dragon','Legendary dragon'];
const sets=['tiny little enormous','red green blue gold','dragon bird','flies glides bounces','slowly quickly','over behind past','castle tower forest'].map(s=>s.split(' '));
const jobs=['Size','Color','Noun','Verb','Adverb','Preposition','Landmark'];
const initial=['enormous','red','dragon','flies','slowly','over','castle'];
const gates=[['little','Size'],['green','Color'],['bird','Creature'],['bounces','Action'],['past','Path'],['forest','Landmark'],['gold','Color']];
const day=()=>new Date().toDateString();
let rows,byWord=new Map(),byId=new Map(),parts=[],focus=[],pid,state,key,mastered,stage,card,mode,paused,question,action,feedback,frame,view,serial=0,pending,notice='',lesson=[];
const spells=[
 ['The ice gate blocks your path. Which spell starts a fire?','ignite'],
 ['Water rushes toward you. Which spell turns it to ice?','freeze'],
 ['A comet is flying at you. Which spell changes its direction?','deflect']
];
async function catalog(){
 const res=await fetch(new URL('./living-cards.gz',import.meta.url));
 if(!res.ok)throw Error('cards');
 const bytes=new Uint8Array(await res.arrayBuffer());
 const stream=new Blob([bytes]).stream();
 rows=await new Response(bytes[0]===31?stream.pipeThrough(new DecompressionStream('gzip')):stream).json();
 for(const [w,m] of Object.entries(extras))rows.push([w,'Magic',m,'','',[],'']);
 rows.forEach((r,i)=>{
  const [word,type,meaning,example,file,chunks,id]=r;
  const w=lower(word);
  const item={word,w,type,meaning,example,file,chunks,id,i};
  rows[i]=item;
  if(!byWord.has(w))byWord.set(w,[]);
  byWord.get(w).push(item);
  if(id)byId.set(id,item);
  if(type==='Word Quest')parts.push(item)
 });
 focus=custom.map(w=>byWord.get(w).find(r=>['Magic','Adventure'].includes(r.type)));
 for(const row of rows){
  const group=byWord.get(row.w);
  row.file||=group.find(r=>r.file)?.file;
  if(!row.chunks.length)row.chunks=group.find(r=>r.type==='Word Quest')?.chunks||[];
 }
}
function profile(){
 pid=activePlayer().id;key='wr-living-v1.'+pid;state=read(key);
 state.wins||={};state.sentence=sets.map((a,i)=>a.includes(state.sentence?.[i])?state.sentence[i]:initial[i]);
 const saved=read('wordraiders.save.'+pid),king=read('wr-kingdom-v1.'+pid);
 mastered=new Set(Object.entries(state.wins).filter(([,v])=>v===true).map(([k])=>k.slice(1)));
 rows.slice(0,24).forEach((r,i)=>{if(king.words?.[i]?.level>=5)mastered.add(r.w)});
 for(const [id,v] of Object.entries(saved.study?.cards||{})){
  if(v.box===3&&byId.has(id)&&!id.startsWith('m:'))mastered.add(byId.get(id).w)
 }
 for(const [id,v] of Object.entries(saved.spelling?.box||{})){
  if(v[0]>=3&&byId.has('s:'+id))mastered.add(byId.get('s:'+id).w)
 }
 for(const r of parts)if(saved.quest?.stars?.[r.id.slice(2)]===3)mastered.add(r.w);
 stage=levels.findLastIndex(n=>mastered.size>=n);
 paused=!!saved.settings?.reducedMotion||matchMedia('(prefers-reduced-motion: reduce)').matches
}
function save(){
 if(activePlayer().id!==pid){dialog.close();return}
 try{localStorage.setItem(key,JSON.stringify(state))}catch{notice='This device could not save your changes.'}
}
function visibleWords(){
 const selection=String(getSelection()).trim();
 const featured=[...document.querySelectorAll('strong,b,mark,[class*="target"],[class*="word"],[class*="term"],[class*="prompt"],[class*="example"]')].filter(e=>e.offsetWidth&&e.innerText?.length<48).map(e=>e.innerText).join(' ');
 const tokens=(selection+' '+featured+' '+[...document.querySelectorAll('main,h1,h2,h3,.quest-card,.study-panel,#app,#root')].filter(e=>e.offsetWidth).map(e=>e.innerText.slice(0,1700)).join(' ')).toLowerCase().match(/[a-z]+(?:['-][a-z]+)*/g)||[];
 return [...new Set(tokens)].filter(w=>byWord.has(w)&&!('a an the to or in is of it and with your you on i my me lesson word words next back home start today play sound hear help first steps echo warm up quick so we let raiders playing game try again see tap choose grade learn practice read'.split(' ').includes(w))).slice(0,20).map(w=>byWord.get(w)[0])
}
async function open(word){
 if(dialog.open)return;
 host.setAttribute('open','');dialog.innerHTML='<main>Opening Living Words…</main>';dialog.showModal();
 try{
  await (pending??=catalog());
  if(!dialog.open)return;
  profile();lesson=word?[]:visibleWords();
  card=focus.find(x=>x.w===word)||lesson[0]||focus[0];
  mode=word==='land'?4:card.w==='rebuild'?0:1;
  question=null;feedback='';action='';render()
 }catch(e){console.error(e);pending=null;dialog.innerHTML='<main>Could not load Living Words. Check your connection and use a current browser.<p>'+button('exit','Close')+'</p></main>'}
}
function stop(){serial++;cancelAnimationFrame(frame);view?.dispose?.();view=null;stopAllStudy()}
dialog.onclose=()=>{host.removeAttribute('open');stop()};
dialog.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.id==='search')$('#results button')?.click()});
dialog.addEventListener('keyup',e=>e.stopPropagation());
function dock(){
 const kingdom=document.querySelector('#kingdom:not([hidden])');
 launch.hidden=!!kingdom||(!activePlayer().name||activePlayer().id==='guest')&&!!document.querySelector('#root');
}
new MutationObserver(dock).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
dock();launch.onclick=()=>open();document.addEventListener('wr-living',e=>open(e.detail));
window.addEventListener('storage',()=>{if(dialog.open&&activePlayer().id!==pid)dialog.close();dock()});
function spellRound(){
 const [prompt,answer]=pick(spells);question={prompt,answer,choices:spells.map(x=>x[1]),spell:true};action='';feedback=''
}
function quiz(r){
 const pool=rows.filter(x=>x.type===r.type&&x.w!==r.w&&x.meaning!==r.meaning);
 const choices=[r.word];for(let i=0;i<50&&choices.length<3;i++){const x=pick(pool.length?pool:focus);if(!choices.includes(x.word))choices.push(x.word)}
 const prompt=r.example&&r.example.toLowerCase().includes(r.w)&&/^[a-z]+$/.test(r.w)&&new RegExp('\\b'+r.w+'\\b','i').test(r.example)?r.example.replace(new RegExp('\\b'+r.w+'\\b','ig'),'____'):'Which matches “'+r.meaning+'”?';
 question={prompt,answer:r.word,choices:choices.sort(()=>Math.random()-.5)};
 mode=2;action='';feedback=''
}
function answer(value){
 if(question.done)return;
 const right=value===question.answer;
 action=question.spell?value:right?'deflect':'ignite';
 const effect={ignite:'Fire bursts from your wand.',freeze:'The guardian turns to ice.',deflect:'The comet changes direction.'};
 feedback=question.spell?effect[action]+' ':'';
 if(!right){question.missed=true;feedback+='Try another choice.';return render()}
 question.done=true;feedback+='Gate cleared! ';
 const w=lower(value),id=':'+w;
 if(question.missed)feedback+='Try it again without a hint.';
 else if(mastered.has(w))feedback+='Already mastered.';
 else if(state.wins[id]&&state.wins[id]!==day()){
  state.wins[id]=true;mastered.add(w);stage=levels.findLastIndex(n=>mastered.size>=n);feedback+='Mastered '+value+'!'
 }else{state.wins[id]=day();feedback+='Win again on another day to master this word.'}
 save();render()
}
function sentence(){const [size,color,n,v,s,p,l]=state.sentence;return 'The '+[size,color,n,v,s,p,'the',l].join(' ')+'.'}
function find(){
 const q=lower($('#search').value),list=mode===0?parts:rows;
 let hits=q?[...(byWord.get(q)||[]).filter(r=>mode||r.type==='Word Quest'),...list.filter(r=>r.w!==q&&r.w.startsWith(q)).slice(0,25)]:mode===0?parts:focus;
 $('#results').innerHTML=hits.slice(0,40).map(r=>button('card:'+r.i,r.word+' · '+r.type)).join('')||'Try a different word.'
}
function render(){
 stop();
 const count=mastered.size;
 let body='',line='';
 if(mode<2){
  if(mode===0&&!card.chunks.length)card=focus[0];
  const chunks=card.chunks;
  line=card.word+'. '+card.meaning+' '+(card.example||'');
  body='<small>'+esc(card.type)+' · '+(mastered.has(card.w)?'Mastered':mode===0?'Tap the parts to join them':'Explore')+'</small><h2>'+esc(card.word)+'</h2>'+
   (chunks.length?'<tiles-wrap>'+chunks.map(([a,b],i)=>'<span style="animation-delay:'+i*.12+'s">'+esc(a)+'<small>'+esc(b)+'</small></span>').join('')+'</tiles-wrap>':'')+
   '<p>'+esc(card.meaning)+'</p>'+(card.example?'<p><em>'+esc(card.example)+'</em></p>':'')+
   (['build','destroy','rebuild'].includes(card.w)?'<div class="row">'+['build','destroy','rebuild'].map(w=>button('demo:'+w,w)).join('')+'</div>':'')+
   '<div class="row">'+button('say','Hear it')+button('test','Battle')+button('next','Next →',true)+'</div>'+
   (lesson.length?'<details open><summary>From this page</summary><div class="row">'+lesson.slice(0,8).map(r=>button('card:'+r.i,r.word)).join('')+'</div></details>':'')+
   '<div class="find"><input type="search" id="search" aria-label="Find a word" placeholder="'+(mode?'Find a word or grammar term':'Find a word with parts')+'">'+button('random','Surprise me')+'</div><div id="results"></div>'
 }else if(mode===2){
  if(!question)spellRound();
  line=question.prompt+' '+feedback;
  body='<small>STONE GUARDIAN</small><p>'+esc(question.prompt)+'</p><div class="row">'+(question.done?button('round','Next battle',true)+button('review','Review words'):question.choices.map((v,i)=>button('answer:'+i,v)).join(''))+'</div><aside role="status">'+esc(feedback||'Choose a word to open the gate.')+'</aside><div class="row">'+button('say','Hear it')+button('spell','Magic spells')+button('test','Current word')+'</div>'
 }else if(mode===3){
  const next=levels[stage+1],due=Object.entries(state.wins).filter(([id,v])=>v!==true&&v!==day()&&!mastered.has(id.slice(1))).map(([id])=>byWord.get(id.slice(1))?.[0]).filter(Boolean);
  line='You have mastered '+count+' words. '+(next?'Only '+(next-count)+' until your '+forms[stage+1]+'!':'Your dragon is legendary!');
  body='<small>'+esc(activePlayer().name)+' · '+count+' mastered</small><h2>'+forms[stage]+'</h2><progress value="'+count+'" max="'+(next||1000)+'"></progress><p>'+line+'</p><div class="row">'+button('say','Hear me')+button(due.length?'due:'+due[0].i:'test',due.length?'Review '+due.length+' due':'Train',true)+'</div><small>Earn a word with first-try wins on two different days, or master it in your lessons. Saved on this device.</small>'+levels.map((n,i)=>'<p>'+(count>=n?'✓ ':'')+forms[i]+' · '+n+'</p>').join('')
 }else{
  line=sentence();
  const unlocked=Math.min(count,gates.length);
  body='<small>MY KINGDOM · Drag to turn</small><p>'+esc(line)+'</p><div class="row">'+sets.map((a,i)=>'<label>'+jobs[i]+'<select data-slot="'+i+'">'+a.filter(v=>gates.findIndex(g=>g[0]===v)<unlocked||v===state.sentence[i]).map(v=>'<option '+(v===state.sentence[i]?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+'</div><div class="row">'+button('say','Read sentence')+button('reset','Reset')+'</div><small>'+count+' mastered · '+(gates[unlocked]?'Next unlock at '+(unlocked+1)+' — '+gates[unlocked][0]:'All sentence choices unlocked')+' · Earn houses as you master words.</small>'
 }
 dialog.className=paused?'paused':'';
 dialog.innerHTML='<header><strong>Living Words</strong><button data-action="repeat" aria-label="Replay">↻</button><button data-action="pause" aria-label="'+(paused?'Play':'Pause')+'">'+(paused?'▶':'II')+'</button><button data-action="exit" aria-label="Close">×</button></header><nav>'+tabs.map((v,i)=>button('tab:'+i,v,i===mode)).join('')+'</nav><canvas width="900" height="450" role="img" aria-label="'+esc(line)+'"></canvas><main>'+body+'<small id="note">'+esc(notice)+'</small></main>';
 dialog.scrollTop=0;
 if(mode<2){$('#search').oninput=find;find()}
 if($('[data-action=say]'))$('[data-action=say]').onclick=()=>{
  if(mode<2)livingVoice(card.id,'meaning',line);
  else livingVoice('','say',line)
 };
 const tiles=$('tiles-wrap');if(tiles)tiles.onclick=()=>{tiles.querySelectorAll('span').forEach(el=>{el.style.padding='7px 0';el.querySelector('small').hidden=true});tiles.style.gap='0';$('[data-action=say]').click()};
 animate(serial)
}
async function animate(token){
 let c=$('canvas');
 if(mode>=3){
  try{
   const {world}=await import('./living-world.js');
   if(token!==serial)return;
   view=world(c,state.sentence,mastered.size,stage,mode===3)
  }catch(e){const fresh=c.cloneNode();c.replaceWith(fresh);c=fresh;$('#note').textContent='Simplified view · 3D unavailable.'}
 }
 if(!view)view=scene(c,card.w,card.file,mode,action,stage,state.sentence);
 const start=performance.now();
 const draw=now=>{
  if(serial!==token)return;
  view.draw(paused?2.2:(now-start)/1000);
  if(!paused)frame=requestAnimationFrame(draw)
 };
 view.ready?.(()=>{if(paused)draw(start)});draw(start)
}
dialog.onchange=e=>{if(e.target.matches('select')){state.sentence[+e.target.dataset.slot]=e.target.value;save();render()}};
dialog.onclick=e=>{
 const val=e.target.closest('button')?.dataset.action;if(!val)return;
 const [op,arg]=val.split(':');
 if(op==='say')return;
 if(op==='exit')return dialog.close();
 if(op==='tab'){mode=+arg;if(mode===2)spellRound();if(!mode&&!card.chunks.length)card=focus[0]}
 if(op==='card'){card=rows[+arg];if(!card.chunks.length)mode=1}
 if(op==='demo'){card=focus.find(r=>r.w===arg);mode=arg==='rebuild'?0:1}
 if(op==='repeat')paused=false;
 if(op==='pause')paused=!paused;
 if(op==='reset'){state.sentence=[...initial];save()}
 if(op==='review')mode=1;
 if(op==='test')quiz(card);
 if(op==='due'){card=rows[+arg];quiz(card)}
 if(op==='spell')spellRound();
 if(op==='round'){if(question.spell)spellRound();else{card=pick(lesson.length>1?lesson:focus);quiz(card)}}
 if(op==='answer')return answer(question.choices[+arg]);
 if(op==='random')card=pick(mode?rows:parts);
 if(op==='next'){const list=!mode?parts:focus.includes(card)?focus:rows;card=list[(list.indexOf(card)+1)%list.length]}
 render()
};

// Play the effect in the existing quest vista without interrupting the Next button.
const kingdom=document.querySelector('#kingdom');
if(kingdom){
 const celebrate=()=>{
  const panel=kingdom.querySelector('.vista.cleared');
  const word=kingdom.querySelector('[data-go^="living:"]')?.dataset.go.slice(7);
  if(!panel||panel.querySelector('canvas')||!custom.includes(word))return;
  const canvas=document.createElement('canvas');
  canvas.width=900;canvas.height=450;canvas.setAttribute('aria-label',word);
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:linear-gradient(#373485,#c77594 45%,#ffcb91 73%,#328db3 74%);z-index:3';
  panel.append(canvas);
  const clip=scene(canvas,word,'',1),begin=performance.now();
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches||read('wordraiders.save.'+activePlayer().id).settings?.reducedMotion;
  function update(now){
   if(!canvas.isConnected||kingdom.hidden)return;
   const t=(now-begin)/1000;clip.draw(still?2.3:t);
   if(!still&&t<2.65)requestAnimationFrame(update)
  }
  update(begin)
 };
 new MutationObserver(celebrate).observe(kingdom,{childList:true});celebrate()
}
