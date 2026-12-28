import {activePlayer} from './wr-learning.js';
import {profilePlan,choose,localModelOrder,pairing} from './learning-commander/core.js';
let last=null,pending=false;
async function mount(){
 const kingdom=document.querySelector('#kingdom:not([hidden])');
 const inKingdom=!!kingdom&&document.body.classList.contains('k-active');
 const classicHome=document.querySelector('.sl-home-head');
 const home=inKingdom?kingdom.querySelector('nav [data-go="home"].active'):classicHome;
 const root=inKingdom?(home?kingdom.querySelector('main'):null):home?.parentElement;
 const old=document.getElementById('wr-learning-commander-card');
 if(!root||activePlayer().id==='guest'){old?.remove();last=null;return}
 const p=activePlayer();
 if(old&&old.dataset.pid===p.id&&old.parentElement===root&&last===p.id)return;
 if(old&&old.dataset.pid!==p.id)old.remove();
 if(pending)return;pending=true;
 try{const plan=await profilePlan(p.id);if(!plan||activePlayer().id!==p.id||!root.isConnected)return;old?.remove();
 const card=document.createElement('section');card.id='wr-learning-commander-card';card.dataset.pid=p.id;card.style.cssText='background:linear-gradient(115deg,#193f48,#142c42);color:#eef7ff;border:1px solid #72c9b4;border-radius:18px;padding:16px;margin:12px 0;display:grid;gap:8px';
 const label=document.createElement('b');label.textContent='✦ LEARNING COMMANDER';label.style.cssText='color:#bfff73;letter-spacing:1px;font-size:13px';
 const t=document.createElement('strong');t.textContent=plan.missions[0]?'Next focus: '+plan.missions[0].focus:'Your personalized learning plan';t.style.fontSize='18px';
 const desc=document.createElement('small');desc.textContent=plan.missions[0]?.reason||'Check your recorded evidence and plan.';
 const link=document.createElement('a');link.href='./learning-commander/';link.textContent='Open my missions ▸';link.style.cssText='background:#bfff73;color:#14271b;padding:12px;border-radius:12px;font-weight:900;text-align:center;text-decoration:none';
 const aiLink=document.createElement('a');aiLink.href='./learning-commander/?connect=1';aiLink.textContent='Connect local AI · grown-up setup';aiLink.style.cssText='color:#d8f6ff;border:1px solid #638092;padding:10px;border-radius:10px;text-align:center;font-weight:700;text-decoration:none;min-height:44px;display:flex;align-items:center;justify-content:center';card.append(label,t,desc,link,aiLink);const today=[...root.querySelectorAll('.sl-section-head')].find(e=>e.textContent.includes('TODAY'));if(inKingdom){const pair=root.querySelector('.pair');if(pair)pair.before(card);else root.append(card)}else if(today)today.before(card);else home.after(card);last=p.id;
 if(pairing())localModelOrder(plan).then(order=>{if(order&&card.isConnected&&activePlayer().id===p.id){const best=choose(plan.all,plan.budget,order)[0];if(best){t.textContent='Next focus: '+best.focus;desc.textContent=best.reason;label.textContent='✦ LEARNING COMMANDER · LOCAL AI'}}}).catch(()=>{/* remains evidence-based offline */});
 }finally{pending=false}
}
new MutationObserver(()=>{try{mount()}catch{}}).observe(document.body,{childList:true,subtree:true});addEventListener('hashchange',()=>{last=null;mount()});addEventListener('focus',()=>{last=null;mount()});addEventListener('storage',()=>{last=null;mount()});mount();
