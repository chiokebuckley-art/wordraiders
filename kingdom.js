(function(){
'use strict';
const regions=['Academy Meadow','Echo Caverns','Spelling Citadel','Ancient Library','Grammar Islands','Mount Comprehension','Lost Civilization','Infinite Archive'];
const skills=['Prefixes','Sound patterns','Spelling','Vocabulary','Grammar','Reading clues','Word roots','Advanced words'];
const goods=['Timber','Crystals','Gold','Stone','Villagers','Blueprints','Relics','Inventions'];
const buildings=['Woodshop','Crystal mine','Mint','Library','Village','Observatory','Temple','Sky academy'];
// Word, power, scene, clue, choices (correct first), context, success, explanation
const quests=`rebuild|re- means again|Fix the bridge|Add a prefix to build so we can build the broken bridge again.|re un pre|The flood swept our bridge away. We need to ___ it.|The bridge is back!|Rebuild means build again.
unlock|un- can reverse an action|Open the chest|Which prefix reverses lock?|un re pre|Use the brass key to ___ the treasure chest.|The lid swings open!|Unlock means undo the lock.
preview|pre- means before|Scout the trail|Add a prefix to view to see a route ahead of time.|pre un mis|Before the hike, let’s ___ the route.|A secret trail appears!|Preview means see beforehand.
light|igh can sound like long i|Light the cave|Which letters complete l___t to make a word that rhymes with bright?|igh ea oa|A lantern gives us ___ in the dark.|The crystals glow!|The letters igh make one vowel sound here.
boat|oa can sound like long o|Cross the lake|Fill b__t to make a word that rhymes with float.|oa oo ea|We rowed our ___ across the cave lake.|You reach the shore!|Boat and float share the long o sound.
sheep|ee can sound like long e|Find the flock|Complete sh__p to rhyme with keep.|ee oo ar|The shepherd counts each woolly ___ before leaving.|The flock is safe!|Two e letters spell one long e sound here.
knight|A silent k|Summon the guard|Which castle guard has a silent first letter?|knight night kite|The armored ___ guarded the gate.|The gate opens!|Knight sounds like night but names a person.
write|A silent w|Send a message|Which word means put words on paper?|write right rite|Please ___ a letter to the queen.|Your message arrives!|The w in write is silent.
their|Words that sound alike|Return the crown|Which spelling shows that something belongs to people?|their there they're|The twins put on ___ crowns.|The twins smile!|Their shows ownership. There points to a place.
fragile|Easily broken|Save the vase|Which label means handle with care?|fragile sturdy heavy|Pack the ___ glass vase in soft cloth.|The vase arrives in one piece!|Something fragile breaks easily.
ancient|Very old|Date a scroll|Which word describes a scroll made thousands of years ago?|ancient modern recent|The ___ scroll was older than the castle.|A hidden date glows!|Ancient describes something from long ago.
predict|Say what may happen|Warn the town|What can you do before a storm arrives?|predict remember repeat|Dark clouds help us ___ rain.|The books stay dry!|Predict means make a judgment about what will happen.
sails|One ship sails|Launch a ship|Choose the verb that fits one ship. The ship ___ today.|sails sail sailing|Our little boat ___ at dawn.|The sails fill with wind!|A singular ship takes sails in the simple present.
quickly|An adverb tells how|Outrun the tide|Which word tells how the crew rows?|quickly sailors blue|The crew paddled ___ to escape the wave.|You beat the tide!|Quickly describes the action.
because|Show a reason|Explain the delay|We stopped ___ the anchor broke. Which word explains why?|because but or|We stayed ashore ___ the sea was rough.|The captain understands!|Because introduces a reason.
shelter|Use clues to infer|Escape the storm|Hail struck the trail. We ran under a ledge. What did we need?|shelter sunlight directions|The cave gave us ___ from the wind.|Your team is warm and dry!|The ledge protects you from hail.
thaw|Use evidence|Free the stream|The sun warmed the ice. Water began to trickle. What did the ice do?|thaw freeze expand|The snow began to ___ in spring.|The stream flows again!|Thaw means stop being frozen.
summit|Read for location|Reach the peak|No path led higher. Clouds lay below us. Where were we?|summit valley shore|From the mountain’s ___ we saw every village.|Your flag flies high!|A summit is the highest point.
transport|port means carry|Move the stones|Which word means carry from place to place?|transport translate transform|We need carts to ___ these stones.|The temple stones arrive!|Trans means across and port means carry.
telescope|tele means far|Locate a star|Which tool lets you see faraway objects?|telescope microscope calendar|A ___ helped us see the moons of Jupiter.|A new star appears!|Tele means far and scope relates to looking.
aqueduct|aqua means water|Water the garden|Which structure carries water to a city?|aqueduct aquarium auditorium|The ___ brought water from the hills.|The garden blooms!|An aqueduct is a channel for carrying water.
illuminate|Bring light to something|Reveal the map|Which word means light up?|illuminate obscure conceal|Use the lamp to ___ the chart.|New islands appear!|Illuminate can also mean make an idea clearer.
evaporate|Change from liquid to gas|Dry the page|What happens when a puddle dries into the air?|evaporate condense freeze|Warm air helps water ___ from the page.|The ink is readable!|Liquid water becomes water vapor.
synthesize|Combine ideas into a whole|Restore the archive|Which word means combine clues into a new explanation?|synthesize separate copy|We must ___ the reports into one account.|The archive awakens!|Synthesize means put parts together to form a whole.`.split('\n').map((row,i)=>{
const [word,power,title,clue,options,context,win,why]=row.split('|');
return {word,power,title,clue,options:options.split(' '),context,win,why,i,r:Math.floor(i/3)}
});
const DAY=86400000, now=()=>Date.now(), day=(n=0)=>{let d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
const read=(k,d={})=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,x)=>localStorage.setItem(k,JSON.stringify(x));
const profiles=()=>read('wordraiders.players.v1',{profiles:[]});
const key=id=>'wr-kingdom-v1.'+id;
const empty=()=>({words:{},days:{},build:{},avatar:{},plan:{}});
const load=id=>({...empty(),...read(key(id))});
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const values=Object.values,sum=a=>a.reduce((x,y)=>x+y,0);
function stats(s){
 const points=quests.map(q=>s.words[q.i]?.level||0),total=sum(points);
 const stock=regions.map((_,i)=>sum(points.slice(i*3,i*3+3)));
 const done=points.filter(Boolean).length,master=points.filter(n=>n===5).length;
 const due=quests.filter(q=>s.words[q.i]?.due<=now()).sort((a,b)=>s.words[a.i].due-s.words[b.i].due);
 const next=quests.find(q=>!points[q.i]);
 const level=1+total*4+master,rank=['Word Scout','Explorer','Word Raider','Scholar','Linguist','Master Linguist','Keeper of Knowledge','Grandmaster of Language'][[10,25,50,100,200,350,500].filter(x=>level>x).length];
 return {points,total,stock,done,master,due,next,level,rank}
}
function score(s,q,stage,right,elapsed){
 const t=now(),w=s.words[q.i]??={level:0,miss:0},d=s.days[day()]??={tries:0,right:0,seconds:0,spells:0,spelled:0,reads:0,read:0,recall:0,kept:0};
 d.tries++;d.seconds+=Math.max(0,Math.min(120,Math.round(elapsed/1000)));
 if(right)d.right++;
 if(stage===2){d.spells++;if(right)d.spelled++}
 if(q.r===5&&stage===0){d.reads++;if(right)d.read++}
 if(stage===4&&w.due<=t&&w.first&&t-w.first>=30*DAY){d.recall++;if(right)d.kept++}
 w.at=t;
 if(!right){w.miss++;w.due=t+300000;w.retry=stage;return}
 if(stage<w.level&&w.retry==null&&!(stage===4&&w.due<=t))return;
 if(stage===w.level&&(stage!==4||w.due<=t)){
 w.level++;if(stage===0)w.first=t;
 }
 if(w.retry===stage){delete w.retry;if(stage===4&&w.level===4){w.due=t+DAY;return}}
 w.due=w.retry!=null?t+300000:t+[0,1,3,7,14,30][w.level]*DAY;
}
function merge(a,b){
 const x=empty();
 for(const k of ['words','days','build'])for(const j of new Set([...Object.keys(a[k]),...Object.keys(b[k])])){
 let u=a[k][j],v=b[k][j];
 if(!u||!v)x[k][j]=u||v;
 else if(k==='words')x[k][j]={...(v.at>u.at?v:u),level:Math.max(u.level,v.level),miss:Math.max(u.miss,v.miss)};
 else if(k==='build')x[k][j]=Math.max(u,v);
 else x[k][j]=Object.fromEntries(Object.keys(u).map(n=>[n,Math.max(u[n],v[n]||0)]))
 }
 for(const k of ['avatar','plan'])x[k]=(b[k].at||0)>(a[k].at||0)?b[k]:a[k];
 return x
}
const busy={},status={};
async function sync(p){
 if(!p?.sync?.code||busy[p.id])return;
 const id=p.id;busy[id]=true;
 try{
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('wordraiders:kingdom:1:'+p.sync.code)));
 const code=Array.from(bytes.slice(0,12),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');
 const url='https://wordraiders-sync.wordraiders.workers.dev/v1/save/'+code;
 for(let attempt=0;attempt<3;attempt++){
 const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!r.ok&&r.status!==404)throw Error();
 const row=r.ok?await r.json():null;
 const remote=row?JSON.parse(row.data):empty();
 if(row&&remote.format!=='kingdom-1')throw Error();
 const local=load(id),joined=merge(local,remote),data=JSON.stringify({...joined,format:'kingdom-1'});
 if(JSON.stringify(joined)!==JSON.stringify(local))save(key(id),joined);
 if(row?.data!==data){
 const post=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data,baseRev:row?.rev||0,savedAt:now()}),signal:AbortSignal.timeout(10000)});
 if(post.status===409)continue;
 if(!post.ok)throw Error();
 if(JSON.stringify(load(id))!==JSON.stringify(joined))continue
 }
 status[id]='Synced '+new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});return
 }
 throw Error()
 }catch{status[id]='Offline · retry pending'}finally{busy[id]=false}
}
const $=s=>document.querySelector(s),root=document.createElement('div');
root.id='kingdom';root.hidden=true;document.body.append(root);
const back=document.createElement('button');back.id='kingdom-back';back.textContent='‹ Adventure';back.hidden=true;document.body.append(back);
const icons=['M12 2 2 10v11h7v-7h6v7h7V10Z','M2 21V4h4v4h4V3h4v5h4V4h4v17h-8v-6h-4v6Z','M7 7V4a5 3 0 0 1 10 0v3M4 7h16v14H4ZM8 12h8v5H8Z','M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15','M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z','M3 6h18M3 12h18M3 18h18','M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14'];
const ico=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>';
const btn=(a,label,c='',disabled=false)=>'<button type="button" data-go="'+a+'" class="'+c+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const big=(a,t)=>btn(a,t+' &nbsp; →','go');
const tag=t=>'<div class="eyebrow">'+t+'</div>';
const art=(n,c='')=>'<span class="art '+(n<4?'realm':'atlas')+' a'+n+' '+c+'"></span>';
const line=(a,n,t,v)=>btn(a,art(n,'thumb')+'<span><b>'+t+'</b><small>'+v+'</small></span>›','line');
const scene=r=>[0,3,4,5,6,7,8,9][r];
const names=['Adventure','Kingdom','Inventory','Notebook','Awards'];
const pages=['home','town','bag','notes','awards'];
const stages=['Recognize','Meaning','Spelling','Context','Recall'];
const companions=['Pip the fox','Sage the owl','Lumi the snow leopard'];
let player,view='home',current=0,stage=0,started=0,feedback='',passed=false,choices=[],parentId='',unlocked=0,classic=false,head=null,pinError='',lastTry=0,teaching=false;
const all=()=>profiles().profiles||[];
const persist=(id,s)=>{save(key(id),s);sync(all().find(x=>x.id===id))};
const go=(v)=>{view=v;feedback='';teaching=false;if(v!=='parent')unlocked=0;render()};
const shuffled=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function start(i,mode){
 const s=load(player.id),w=s.words[i];current=i;stage=mode??(w?.retry??Math.min(4,w?.level||0));
 if(stage===4&&w?.due>now()&&w.retry==null)stage=3;
 const q=quests[i];
 choices=shuffled(stage===0?q.options:stage===1?[q.why,...shuffled(quests.filter(x=>x.r===q.r&&x.i!==i)).map(x=>x.why)]:[q.word,...quests.filter(x=>x.r===q.r&&x.i!==i).map(x=>x.word)]);
 started=now();passed=false;go('play')
}
function check(answer){
 if(passed||view!=='play')return;
 const q=quests[current],s=load(player.id);
 const right=answer.trim().toLowerCase()===(stage===0?q.options[0]:stage===1?q.why:q.word).toLowerCase();
 score(s,q,stage,right,now()-started);persist(player.id,s);started=now();
 passed=right;feedback=right?q.win:'Try again. '+q.power+'. '+q.why;
 render()
}
function play(s,x){
 const q=quests[current],w=s.words[current],correct=stage===0?q.options[0]:stage===1?q.why:q.word;
 const prompt=[q.clue,'What does “'+q.word+'” mean?','Spell the missing word.',q.context,'Remember the missing word without choices.'][stage];
 const code=stage===0&&current<3?'<div class="tiles"><em>?</em> + <em>'+['build','lock','view'][current]+'</em></div>':'';
 const textInput=stage===2||stage===4;
 return tag('Step '+(stage+1)+' / 5 · '+stages[stage])+(passed?
 '<h2>'+(stage===0?q.win:'Well done!')+'</h2><p><strong>'+q.word+'</strong> · '+q.why+'</p>'+meter(w.level,5)+btn('living:'+q.word,'✦ Animate '+q.word,'quiet')+
 (teaching?'<p>Explain “'+q.word+'” to a friend. Use it in a different sentence, then check your meaning.</p>'+btn('example','Show an example','quiet')+'<p id="k-example"></p>':btn('teach','Teach it back','quiet'))+
 big(stage<3?'nextStage':'home',stage<3?'Try '+stages[stage+1].toLowerCase():'Back to the trail')+(stage<3?btn('home','Finish for now','quiet'):''):
 '<h2>'+q.title+'</h2><p>'+prompt+'</p>'+(textInput?'<p>'+q.context+'</p>':code)+
 '<div role="status">'+(feedback?'<p class="hint">'+feedback+'</p>':'')+'</div>'+
 (textInput?'<form><input aria-label="Missing word" maxlength="30" placeholder="Type the word" autocomplete="off" autocapitalize="none" spellcheck="false" required><button class="go">Check word</button></form>':'<div class="options">'+choices.map((c,i)=>btn('pick:'+i,c)).join('')+'</div>')+
 (x.total>=5?btn('hint','Clue','quiet'):'')+btn('hear',ico(6)+' Hear it','quiet')+btn('home','Leave quest','quiet'))
}
const meter=(n,max)=>'<progress value="'+Math.min(n,max)+'" max="'+max+'"></progress><small>'+n+' of '+max+'</small>';
function recommended(s,x){
 const plan=s.plan;
 if(plan.i!=null&&quests[plan.i]&&!(s.words[plan.i]?.at>=plan.at&&s.words[plan.i]?.retry==null))return quests[plan.i];
 return x.due[0]||x.next||quests[x.points.indexOf(Math.min(...x.points))]
}
function home(s,x,q){
 const w=s.words[q.i],assigned=s.plan.i===q.i&&!(w?.at>=s.plan.at&&w.retry==null);
 const intro=!x.done&&q.i===0;
 return tag((assigned?'Assigned quest':w?.due<=now()?'Review time':w?.level?'Practice':'Today’s quest')+' · 3 min')+
 '<h1>'+q.title+'</h1><p>'+(w?.level?'Practice '+stages[w.retry??(w.due>now()?Math.min(3,w.level):Math.min(4,w.level))].toLowerCase()+' in '+regions[q.r]+'.':intro?'Learn how <strong>re-</strong> means again.':q.power+'.')+'</p>'+
 (intro?'<div class="tiles"><em>re</em> + <em>build</em> → <b><strong>re</strong>build</b></div>':'')+
 big('start:'+q.i,w?.level?'Practice now':'Start quest')+
 '<div class="pair">'+btn('map','Explore map','quiet')+btn('classic','All lessons & games','quiet')+'</div>'+
 btn('living:rebuild','✦ Living Words · Dragon & kingdom','quiet')+'<small>'+esc(player.name)+' · '+x.rank+' · Lv '+x.level+'</small>'
}
function map(s,x){
 return tag('World map · '+x.done+' / '+quests.length)+'<h2>Choose your trail</h2>'+regions.map((r,i)=>line('region:'+i,scene(i),r,skills[i]+' · '+x.points.slice(3*i,3*i+3).filter(Boolean).length+'/3 found')).join('')+btn('classic','Original quests & academies','quiet')
}
const stars=n=>'<strong>'+'★'.repeat(n)+'</strong>'+'☆'.repeat(5-n);
function wordLine(q,s){return line('start:'+q.i,scene(q.r),q.title+' '+stars(s.words[q.i]?.level||0),s.words[q.i]?.level?q.word+' · '+q.power:q.power)}
function town(s,x){
 const count=sum(values(s.build)),family=all().map(p=>stats(load(p.id))),together=sum(family.map(f=>f.total)),helpers=family.filter(f=>f.total).length;
 return tag('Level '+(count+1)+' · '+x.done+(x.done===1?' word found':' words found'))+'<h2>'+esc(player.name)+'’s kingdom</h2><p>Each new star gives your region one resource. Build at 1, 5 and 10 stars.</p>'+
 buildings.map((b,i)=>{const n=s.build[i]||0,cost=[1,5,10][n];return '<div class="item">'+art(scene(i),'thumb')+'<span><b>'+b+' · '+['Site','Built','Grand','Royal'][n]+'</b><small>'+goods[i]+' · '+x.stock[i]+(cost?' / '+cost:'')+'</small></span>'+(!cost?'★':x.stock[i]>=cost?btn('build:'+i,n?'Upgrade':'Build','mini'):btn('region:'+i,'Earn','mini'))+'</div>'}).join('')+
 '<h3>Family kingdom</h3><p>'+helpers+' explorers · '+together+' stars together</p>'+meter(together,30)+'<p>'+(together>=30&&helpers>=2?'Royal harbor unlocked! Your team can now sail together.':'Two players and 30 stars unlock the royal harbor. Everyone on this device contributes.')+'</p>'+(together>=30&&helpers>=2?line('region:4',6,'Royal harbor','Set sail for Grammar Islands'):'')
}
const gear=['Trail scarf','Star cloak','Royal crown','Sky rider'];
function wardrobe(s,x){
 return '<h3>Outfit & mount</h3><div class="options">'+gear.map((t,i)=>btn('gear:'+i,t+(x.total<[0,5,15,30][i]?' · '+[0,5,15,30][i]+' stars':s.avatar.gear===i?' ✓':''),s.avatar.gear===i?'mini':'',x.total<[0,5,15,30][i])).join('')+'</div>'+(x.total>=5?'<p>Scout ability unlocked · use a clue in any mission.</p>':'<p>Collect 5 stars to unlock a clue during missions.</p>')
}
function awards(s,x){
 return tag('Level '+x.level)+'<h2>'+x.rank+'</h2>'+meter(x.total,120)+'<h3>Choose your companion</h3>'+companions.map((a,i)=>btn('avatar:'+i,art(i+10,'thumb')+a+(x.done<[0,3,9][i]?' · '+[0,3,9][i]+' words':(s.avatar.i||0)===i?' ✓':''),'line',x.done<[0,3,9][i])).join('')+
 '<h3>Milestones</h3>'+[[x.done,1,'Bridge scout'],[x.done,8,'Trail explorer'],[sum(values(s.build)),8,'Royal architect'],[x.master,1,'Memory keeper'],[x.master,24,'Lexicon restored']].map(([n,k,t])=>'<p>'+(n>=k?'★ ':'◇ ')+t+' · '+Math.min(n,k)+'/'+k+'</p>').join('')
}
const pinKey='wr-family-lock-v1';
async function hash(pin,salt){
 const enc=new TextEncoder(),secret=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);
 return Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:200000,hash:'SHA-256'},secret,256))).join('-')
}
async function unlock(form){
 if(now()-lastTry<1200)return;
 lastTry=now();
 const lock=read(pinKey),pin=form.elements.pin.value,salt=lock.salt||crypto.randomUUID();
 const digest=await hash(pin,salt);
 if(view!=='parent')return;
 if(lock.digest?digest!==lock.digest:pin!==form.elements.repeat.value){pinError='Check the PIN and try again.';render();return}
 if(!lock.digest)save(pinKey,{salt,digest});
 pinError='';unlocked=now()+300000;parentId=player.id;render()
}
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'—';
function parent(){
 if(unlocked<=now()){
 const set=read(pinKey).digest;
 return tag('Grown-ups')+'<h2>'+(set?'Enter parent PIN':'Create a parent PIN')+'</h2><p>This lock applies to this browser only. Set it yourself before handing over the device.</p><form><input name="pin" type="password" inputmode="numeric" pattern="[0-9]{4,8}" placeholder="4–8 digits" aria-label="Parent PIN" required>'+(set?'':'<input name="repeat" type="password" inputmode="numeric" placeholder="Repeat PIN" aria-label="Repeat PIN" required>')+'<p role="alert">'+pinError+'</p><button class="go">'+(set?'Unlock':'Set PIN')+'</button></form>'+btn('home','Back','quiet')
 }
 const p=all().find(t=>t.id===parentId)||player,s=load(p.id),x=stats(s),week=Array.from({length:7},(_,i)=>s.days[day(i-6)]||{}),tot=k=>sum(week.map(d=>d[k]||0));
 const legacy=read('wordraiders.save.'+p.id),earned=obj=>sum(values(obj?.stars||{}).filter(Number.isFinite));
 const missed=quests.filter(q=>s.words[q.i]?.miss).sort((a,b)=>s.words[b.i].miss-s.words[a.i].miss);
 let streak=0;while(streak<3650&&s.days[day(-streak)]?.tries)streak++;
 return tag('Parent dashboard')+'<h2>'+esc(p.name)+'</h2><div class="options">'+all().map(t=>btn('child:'+esc(t.id),esc(t.name),t.id===p.id?'mini':'')).join('')+'</div>'+
 '<p>'+(p.sync?status[p.id]||'Checking sync…':'Local profile · link from original Settings')+'</p>'+btn('refresh','Refresh linked players','quiet')+
 '<h3>Adventure · last 7 days</h3><div class="chart">'+week.map((d,i)=>'<span>'+(d.tries||0)+'<i style="height:'+Math.round(72*(d.tries||0)/Math.max(1,...week.map(d=>d.tries||0)))+'px"></i>'+new Date(now()-(6-i)*DAY).toLocaleDateString('en',{weekday:'short'})+'</span>').join('')+'</div><small>Attempts per day · '+streak+' day streak</small>'+
 [['Weekly goal',tot('tries')+' / '+((s.plan.goal||5)*7)],['Accuracy',pct(tot('right'),tot('tries'))],['Spelling',pct(tot('spelled'),tot('spells'))],['Reading clues',pct(tot('read'),tot('reads'))],['30+ day recall',pct(tot('kept'),tot('recall'))],['Answer time',Math.round(tot('seconds')/60)+' min'],['Mastered · all time',x.master+' / 24'],['Due for review',x.due.length],['Original Word Quest',earned(legacy.quest)+' stars'],['Original Spelling Quest',earned(legacy.spelling)+' stars']].map(([k,v])=>'<div class="item"><span>'+k+'</span><b>'+v+'</b></div>').join('')+
 '<small>— means no eligible attempts. Recall counts scheduled checks at least 30 days after first success.</small><h3>Missed words · all time</h3><p>'+(missed.map(q=>q.word+' ('+s.words[q.i].miss+')').join(', ')||'None yet')+'</p>'+
 '<h3>Next assignment</h3><p>Suggested · '+(x.due[0]||missed[0]||x.next||quests[0]).title+'</p><select aria-label="Assignment">'+quests.map(q=>'<option value="'+q.i+'" '+(q.i===(s.plan.i??(x.due[0]||missed[0]||x.next)?.i)?'selected':'')+'>'+q.title+' · '+q.word+'</option>').join('')+'</select>'+
 '<p>Daily goal · attempts</p><input type="number" min="1" max="50" aria-label="Daily goal" value="'+(Number(s.plan.goal)||5)+'">'+big('assign','Save assignment')+
 '<p role="status" id="k-saved">'+(s.plan.i!=null?'Last assigned · '+quests[s.plan.i]?.title:'')+'</p>'+btn('home','Lock & leave','quiet')
}
const relics=[
 ['Bridge',''],['Chest','M8 31h64v31H8z M8 31q0-22 32-22t32 22 M8 39h64 M36 33h8v14h-8Z'],['Trail','M39 65V8M9 15h54l9 9-9 9H9ZM71 39H18L9 47l9 8h53Z'],
 ['Lantern','M16 26h48l-5 34H21ZM11 26L40 9l29 17ZM24 61h32M40 9V3'],['Boat','M6 44h68L60 60H20ZM40 6v38M36 10L12 39h24ZM45 17v22h21Z'],['Flock','M18 49C-3 40 8 20 23 22 26 3 51 5 54 22 77 11 78 46 60 47Q39 63 18 49ZM24 51v10M53 50v11M59 25v5'],
 ['Shield','M40 6L67 16V38Q67 54 40 65Q13 54 13 38V16ZM40 7V62M14 30h52'],['Letter','M7 12h66v45H7ZM7 12L40 40 73 12M7 57l22-26M73 57L51 31'],['Crown','M14 56L6 16l20 16L40 8l14 24 20-16-8 40ZM14 47h52'],
 ['Vase','M25 7h30L49 25C79 38 59 61 51 62H29C21 61 1 38 31 25ZM30 17h20M20 37h40M20 49h40'],['Scroll','M20 9h42v46H20zM13 9h55M13 56h55M29 23h24M29 33h20M29 43h14'],['Storm','M16 37C0 26 17 11 27 17 37-5 60 10 58 21 74 15 79 37 61 37ZM42 38L29 53h10l-2 12 16-18H42Z'],
 ['Ship',4],['Wave','M8 45Q23 46 30 26Q42 3 68 24Q39 23 53 42Q64 56 73 46Q54 68 8 45Z'],['Anchor','M40 21V60M24 29h32M10 40Q40 80 70 40M10 40v14M70 40v14M40 21a8 8 0 1 1 .1 0'],
 ['Shelter','M6 58L40 8 74 58ZM40 27L25 58h30Z'],['Stream','M40 6Q-4 58 40 63Q84 58 40 6ZM26 44q1 10 12 11'],['Peak','M4 60L36 15l17 26 9-14 15 33ZM36 15V2l20 5-20 7M22 35l12-4 6 8 6-7'],
 ['Cart','M7 19h52v26H7ZM59 28l14-11M20 59a7 7 0 1 1 .1 0M49 59a7 7 0 1 1 .1 0'],['Star','M40 4L50 25 73 27 56 43 60 65 40 54 20 65 24 43 7 27 30 25Z'],['Aqueduct','M6 14h68v43H62V39a8 8 0 0 0-16 0v18H34V39a8 8 0 0 0-16 0v18H6ZM6 23h68'],
 ['Lamp',3],['Water',16],['Book','M40 19Q26 6 6 11V54Q25 49 40 62Q55 49 74 54V11Q54 6 40 19V62M14 22l16 4M14 33l16 4M65 22l-16 4M65 33l-16 4']
];
function badge(i,won){
 if(!i)return '';
 const [label,p]=relics[i];
 return '<div class="relic '+(won?'won':'')+'"><svg viewBox="0 0 80 70" role="img" aria-label="'+label+'"><path d="'+(typeof p==='number'?relics[p][1]:p)+'"/></svg>'+(won?'<b>✓</b>':'')+'</div>'
}
function team(){
 const members=all().map(p=>load(p.id)),today=members.filter(s=>s.days[day()]?.right>0).length;
 return '<h3>Family expedition</h3><p>Each explorer gets one answer right today to light the beacon.</p>'+meter(today,Math.max(2,members.length))+(today>=Math.max(2,members.length)?'<p>✦ Beacon lit! The team found a hidden trail.</p>'+line('bonus',9,'Secret trail','Play a mystery quest together'):'')
}

function render(){
 const s=load(player.id),x=stats(s),q=recommended(s,x),r=view==='play'?quests[current].r:view==='region'?current:q.r;
 const hero=view==='home'||view==='play'||view==='town';
 let content='';
 switch(view){
 case 'home':content=home(s,x,q);break;
 case 'play':content=play(s,x);break;
 case 'town':content=btn('living:land','✦ Build in 3D','quiet')+town(s,x)+team();break;
 case 'awards':content=awards(s,x)+wardrobe(s,x);break;
 case 'map':content=map(s,x);break;
 case 'region':content=tag(skills[r])+'<h2>'+regions[r]+'</h2>'+quests.filter(t=>t.r===r).map(t=>wordLine(t,s)).join('')+btn('map','‹ World map','quiet');break;
 case 'bag':content=tag(x.done+' powers · '+x.master+' mastered')+'<h2>My inventory</h2><p>Recognize, explain, spell, use, then recall each word after two weeks.</p>'+quests.filter(t=>s.words[t.i]?.level).map(t=>wordLine(t,s)).join('')+big('map','Find word powers');break;
 case 'notes':content=tag('Review trail')+'<h2>My notebook</h2><p>Daily goal · attempts</p>'+meter(s.days[day()]?.tries||0,s.plan.goal||5)+'<h3>Due now</h3>'+(x.due.map(t=>wordLine(t,s)).join('')||'<p>You’re caught up.</p>')+'<h3>Tricky words</h3>'+(quests.filter(t=>s.words[t.i]?.miss).map(t=>wordLine(t,s)).join('')||'<p>Missed words will appear here.</p>')+big('notebook','Open original notebook');break;
 case 'parent':content=parent();break;
 case 'menu':content=tag('WordRaiders')+'<h2>Explorer menu</h2>'+line('map',0,'World map','8 regions · 24 quests')+line('classic',5,'All lessons & games','Original home, grade journey, settings and sync')+line('switch',10,'Switch player','Choose or add a profile')+line('parent',2,'Parent dashboard','Progress, goals & assignments')+'<h3>Buckley Academy</h3><a href="/engineering-quest/">Engineering Quest ↗</a> · <a href="/Science/">Science Islands ↗</a>'+btn('home','Close','quiet');break;
 }
 const pic=view==='town'?2:r===0&&((view==='play'&&passed&&current===0)||(s.words[0]?.level&&!(view==='play'&&current===0)))?1:scene(r);
 root.innerHTML='<section class="shell"><header>'+btn('switch',art(10+(s.avatar.i||0),'portrait outfit'+Number(s.avatar.gear||0))+('<span class="crest">'+(['','✦','♛','♞'][s.avatar.gear]||'')+'</span>')+'<span class="sr">Switch player</span>','circle')+btn('home','WORD<strong>RAIDERS</strong>','brand')+btn('menu',ico(5)+'<span class="sr">Menu</span>','circle')+'</header>'+
 (hero?'<div class="vista '+(view==='play'?'short '+(passed?'cleared':''):'')+'">'+art(pic)+(view==='play'?badge(current,passed):'')+'<span>'+(view==='town'?'Family lands':regions[r])+'</span>'+(view==='town'?buildings.map((b,i)=>s.build[i]?'<b style="left:'+([12,37,62,82,22,46,68,86][i])+'%;top:'+(i<4?43:74)+'%" title="'+b+'">'+['','◆','★','♛'][s.build[i]]+'</b>':'').join(''):'')+'</div>':'')+
 '<main tabindex="-1">'+content+'</main><nav>'+pages.map((v,i)=>btn(v,ico(i)+names[i],v===view?'active':'')).join('')+'</nav></section>';
 root.scrollTop=0;
 if(view!=='home')root.querySelector('main')?.focus?.({preventScroll:true});
}
function leave(action){
 unlocked=0;classic=true;root.hidden=true;document.body.classList.remove('k-active');back.hidden=false;
 if(action==='switch')head.querySelector('.sl-avatar')?.click();
 if(action==='notebook')window.wrNotebook?.open('today')
}
function action(a){
 const [v,arg]=a.split(':'),i=Number(arg),s=load(player.id);
 if(v==='living')return document.dispatchEvent(new CustomEvent('wr-living',{detail:arg}));
 if(view==='parent'&&unlocked&&now()>=unlocked)return go('parent');
 if(['classic','switch','notebook'].includes(v))return leave(v);
 if(v==='bonus')return start(Math.floor(Math.random()*quests.length),0);
 if(v==='start')return start(i);
 if(v==='region')current=i;
 if(v==='pick')return check(choices[i]);
 if(v==='nextStage')return start(current,stage+1);
 if(v==='teach'){teaching=true;return render()}
 if(v==='example'){let q=quests[current];$('#k-example').textContent=q.context.replace('___',q.word);return}
 if(v==='hint'){const q=quests[current];root.querySelector('[role=status]').textContent=stage===0?q.power:stage===1?q.context.replace('___',q.word):'Starts with '+q.word[0]+' · '+q.word.length+' letters';return}
 if(v==='gear'){if(stats(s).total>=[0,5,15,30][i])s.avatar={...s.avatar,gear:i,at:now()};persist(player.id,s);return render()}
 if(v==='hear'){
 const q=quests[current],t=stage===0?q.clue:stage===1?q.word:q.context.replace('___',q.word);
 if(window.speechSynthesis){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-US';speechSynthesis.speak(u)}else root.querySelector('[role=status]').textContent='Speech is unavailable on this device.';
 return
 }
 if(v==='build'){const n=s.build[i]||0;if(stats(s).stock[i]>=[1,5,10][n])s.build[i]=n+1;persist(player.id,s);return render()}
 if(v==='avatar'){if(stats(s).done>=[0,3,9][i])s.avatar={...s.avatar,i,at:now()};persist(player.id,s);return render()}
 if(v==='child'&&unlocked>now()){parentId=arg;return render()}
 if(v==='refresh'){Promise.all(all().map(sync)).then(()=>{if(view==='parent')render()});return}
 if(v==='assign'&&unlocked>now()){
 const t=load(parentId);t.plan={i:Number(root.querySelector('select').value),goal:Math.min(50,Math.max(1,Math.round(Number(root.querySelector('input').value)||5))),at:now()};persist(parentId,t);$('#k-saved').textContent='Saved · '+quests[t.plan.i].title;return
 }
 go(v)
}
function fail(e){console.error('Adventure unavailable',e);leave('classic');back.textContent='Retry adventure'}
root.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)try{action(b.dataset.go)}catch(err){fail(err)}});
root.addEventListener('submit',e=>{e.preventDefault();try{if(view==='parent')unlock(e.target).catch(fail);else if(view==='play')check(e.target.querySelector('input').value)}catch(err){fail(err)}});
back.onclick=()=>{classic=false;head=null;mount()};
function mount(){
 const h=$('#root .sl-home-head');
 if(!h){head=null;classic=false;unlocked=0;back.hidden=root.hidden=true;document.body.classList.remove('k-active');return}
 const list=profiles(),p=list.profiles?.find(t=>t.id===list.active);
 if(!p||classic||h===head&&player?.id===p.id)return;
 player=p;head=h;
 try{go('home');root.hidden=false;back.hidden=true;document.body.classList.add('k-active');
 Promise.all(all().map(sync)).then(()=>{if(!root.hidden&&view==='home')render()})
 }catch(e){fail(e)}
}
new MutationObserver(mount).observe($('#root'),{childList:true,subtree:true});
mount();
document.addEventListener('visibilitychange',()=>{if(document.hidden){unlocked=0;if(view==='parent'&&!root.hidden)go('home')}else if(player)all().forEach(sync)});
setInterval(()=>{if(unlocked&&now()>=unlocked&&!root.hidden)go('home')},3000);
setInterval(()=>{if(!document.hidden&&player)all().forEach(sync)},60000)
})();
