export const normalize = s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'");
export const words = s=>normalize(s).match(/[a-z]+(?:'[a-z]+)?|\d+(?:\.\d+)?/g)||[];
export function splitText(text,limit=15){
 const parts=String(text).match(/[^.!?]+(?:[.!?]+["”']?|$)/g)||[text], out=[];
 for(const s of parts){let items=s.trim().split(/\s+/), cur=[];for(const token of items){if(cur.length&&words(cur.concat(token).join(' ')).length>limit){out.push(cur.join(' '));cur=[]}cur.push(token)}if(cur.join(' ').trim())out.push(cur.join(' '))}
 return out;
}
// Word-level edit alignment is a suggestion, not pronunciation scoring.
export function align(expected, observed){
 const a=words(expected),b=words(observed).slice(0,120),n=a.length,m=b.length;
 if(!n||!m)return {states:a.map(()=> 'uncertain'),matched:0,heard:b.length};
 const d=Array.from({length:n+1},()=>Array(m+1).fill(0));for(let i=0;i<=n;i++)d[i][0]=i;for(let j=0;j<=m;j++)d[0][j]=j;
 for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
 const raw=a.map(()=> 'uncertain');let i=n,j=m;
 while(i||j){if(i&&j&&a[i-1]===b[j-1]&&d[i][j]===d[i-1][j-1]){raw[--i]='heard';j--}else if(i&&j&&d[i][j]===d[i-1][j-1]+1){raw[--i]='possible';j--}else if(i&&d[i][j]===d[i-1][j]+1){raw[--i]='possible'}else if(j)j--;else i--}
 const matched=raw.filter(x=>x==='heard').length;
 const states=raw.map((x,k)=>x==='heard'?'heard':matched>=2&&matched/n>=.55&&(raw[k-1]==='heard'||raw[k+1]==='heard')?'check':'uncertain');
 return{states,matched,heard:m};
}
export const skillOf=t=>({literal:'literal-detail',main:'main-idea',theme:'main-idea',sequence:'sequence-q',why:'reason-cause',inference:'inference-q',vocab:'vocab-context',evidence:'reason-evidence',claim:'author-claim',author:'author-claim',craft:'author-claim',feature:'literal-detail',compare:'inference-q',structure:'sentence-structure'}[t]||'literal-detail');
export const gradeLabel=g=>g===0?'Kindergarten':'Grade '+g;
export function choosePractice(list,grade){return list.filter(p=>p.grade===grade&&p.pool==='practice'&&typeof p.text==='string'&&p.questions?.length>0);}
export function progressKey(pid){return 'wr-read-with-me.v1.'+pid}
export function readProgress(pid,storage){try{const v=JSON.parse(storage.getItem(progressKey(pid))||'null');return {grade:0,runs:[],review:{},...(v&&v.v===1?v:{})}}catch{return {grade:0,runs:[],review:{}}}}
export function persist(pid,data,storage){if(!pid||pid==='guest')return false;storage.setItem(progressKey(pid),JSON.stringify({v:1,grade:data.grade,runs:data.runs.slice(-200),review:Object.fromEntries(Object.entries(data.review).slice(-200))}));return true}
export function suggestedGrade(runs,grade){
 const unique=new Set(runs.filter(r=>r.grade===grade&&r.answered>0&&r.right/r.answered>=.8&&!r.assisted&&!r.familiar).map(r=>r.passage));
 return grade<12&&unique.size>=3?grade+1:grade;
}
export function recordReview(state,word){const w=normalize(word).trim();if(!/^[a-z]+(?:'[a-z]+)?$/.test(w)||w.length>40)return;state.review[w]={word:w,at:Date.now(),count:Math.min(999,(state.review[w]?.count||0)+1)}}
