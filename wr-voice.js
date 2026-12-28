// WordRaiders reading voice for the standalone pages (Sound Code, First Steps, Sentence Decoder).
// Fixed instruction clips use Heart first; for dynamic speech, same choice as the main app: the player's own voice from Settings if it is set, otherwise the best English voice
// on the device (Google US English first, then premium / enhanced / natural voices; novelty voices last), at the
// player's speech rate and volume. Honours Mute and "voice reading" off. Voices load late on some phones, so the
// list is re-read when the device announces them.
import {playHeart,cancelHeart,hasHeart,heartDuration,commanderText} from './wr-heart.js?v=1';
export {heartDuration,commanderText};
const activeId = () => {try{return JSON.parse(localStorage.getItem('wordraiders.players.v1')||'null')?.active||''}catch{return ''}};
const save = () => { try { const r = JSON.parse(localStorage.getItem('wordraiders.players.v1') || 'null'); const id = r && r.active; return id ? JSON.parse(localStorage.getItem(`wordraiders.save.${id}`) || '{}') || {} : {}; } catch { return {}; } };
export function settings(){ const s = save().settings || {}; const num = (v, d) => Number.isFinite(+v) ? +v : d;
 return { mute: s.mute === true, speech: s.speech !== false, voice: typeof s.voice === 'string' ? s.voice.trim() : '', speechVolume: Math.min(1, num(s.speechVolume, .85)), speechRate: Math.max(.75, Math.min(1.1, num(s.speechRate, .9))) }; }
function score(v){
 const t = v.name; let n = 0;
 if (/^en/i.test(v.lang)) n += 4; if (/en[-_]US/i.test(v.lang)) n += 3;
 if (/google us english/i.test(t)) n += 35; else if (/google (uk|australia|india) english/i.test(t)) n += 20; else if (/google/i.test(t)) n += 15;
 if (/ava|allison|zoe|karen|moira|daniel|serena|aria|jenny|ana|michelle|libby|sonia|guy|davis/i.test(t)) n += 8;
 const r = `${v.name} ${v.voiceURI ?? ''}`.toLowerCase();
 if (/premium/i.test(r)) n += 14; else if (/enhanced|natural|neural|online/i.test(r)) n += 10; else if (/compact/i.test(r)) n -= 12;
 if (/samantha/i.test(t)) n += 2;
 if (/compact|eloquence|fred|zarvox|albert|bad news|bells|boing|bubbles|cellos|deranged|good news|jester|organ|superstar|trinoids|whisper|wobble|junior|kathy|ralph|grandma|grandpa|rocko|shelley|eddy|flo|reed|sandy|bahh|hysterical|princess/i.test(t)) n -= 20;
 return n;
}
let cache = [];
function voices(){ try { const v = speechSynthesis.getVoices().filter(x => /^en/i.test(x.lang)).sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name)); if (v.length) cache = v; } catch {} return cache; }
if (typeof window !== 'undefined' && 'speechSynthesis' in window) { voices(); try { speechSynthesis.addEventListener('voiceschanged', voices); } catch {} }
export const voiceList = () => voices();
/** Save the player's reading voice in their WordRaiders settings ('' = best on this device), so the whole app uses it. */
export function setVoice(name){ try { const r = JSON.parse(localStorage.getItem('wordraiders.players.v1') || 'null'), id = r && r.active; if (!id) return false; const k = `wordraiders.save.${id}`, raw = JSON.parse(localStorage.getItem(k) || '{}') || {}; raw.settings = { ...(raw.settings || {}), voice: String(name || '').slice(0, 80) }; raw.savedAt = Date.now(); localStorage.setItem(k, JSON.stringify(raw)); return true; } catch { return false; } }
export function pickVoice(){ const vs = voices(); if (!vs.length) return null; const want = settings().voice;
 if (want) { const w = want.toLowerCase(); const hit = vs.find(v => v.name === want || v.voiceURI === want || v.name.toLowerCase() === w || (v.voiceURI && v.voiceURI.toLowerCase() === w)); if (hit) return hit; }
 // On iPhone/iPad, the voice set in iOS Settings (often a Siri voice) isn't in the list a web page sees. When the
 // device only offers basic voices, leave the voice unset so iOS reads with its own system voice.
 if (isIOS() && vs[0] && score(vs[0]) < 15) return null;
 return vs[0] || null; }
export const isIOS = () => typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
/** Why speech can't play right now (a short message), or '' when it can. */
export function blocked(){ const s = settings();
 if (s.mute || !s.speech) return 'Reading is off. Turn on voice reading in WordRaiders settings to listen.';
 if (s.speechVolume <= 0) return 'Voice volume is zero. Raise Voice volume in Settings.';
 if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return 'This browser has no reading voice. Try your device browser.';
 return ''; }
// Cancel both playback modes; word-boundary read-aloud remains native and unmodified.
let nativeCancel=null;
export function cancel(){cancelHeart();const old=nativeCancel;nativeCancel=null;try{if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel()}catch{};try{old?.()}catch{}}
function nativeSpeak(text,opts,s){
 if(typeof window==='undefined'||!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance==='undefined'){opts.onerror?.('This browser has no reading voice.');return null}
 const u = new SpeechSynthesisUtterance(text), v = pickVoice();
 if (v) u.voice = v; u.lang = (v?.lang || 'en-US').replace('_', '-');
 u.rate = Math.max(.6, Math.min(1.1, s.speechRate * (opts.rate || 1))); u.pitch = 1; u.volume = s.speechVolume;
 if (opts.onboundary) u.onboundary = opts.onboundary; if (opts.onstart) u.onstart = opts.onstart;
 let ended=false;const finish=()=>{if(ended)return;ended=true;if(nativeCancel===stopped)nativeCancel=null;};
 const stopped=()=>{if(ended)return;finish();opts.oncancel?.()};nativeCancel=stopped;
 u.onend=e=>{if(ended)return;finish();opts.onend?.(e)};
 u.onerror=e=>{if(ended)return;finish();if(['canceled','interrupted'].includes(e.error))opts.oncancel?.();else opts.onerror?.('Device voice unavailable. Continue using the text.')};
 speechSynthesis.speak(u);return u;
}
/** Heart is used only for exact fixed instructions. Dynamic text and synchronized word/phoneme speech keep the original device voice. */
export function speak(text, opts = {}){
 if(!text)return null;const s=settings(),pid=activeId();
 if(s.mute||!s.speech||s.speechVolume<=0)return null;
 cancel();
 const allowed=()=>{const q=settings();return activeId()===pid&&!q.mute&&q.speech&&q.speechVolume>0&&(!opts.allowed||opts.allowed())};
 if(!opts.onboundary&&hasHeart(text)){
  const result=playHeart(text,{rate:s.speechRate*(opts.rate||1),volume:s.speechVolume,allowed,onstart:opts.onstart,onend:opts.onend,oncancel:opts.oncancel,
   fallback:()=>{if(allowed())nativeSpeak(text,opts,settings());else opts.oncancel?.()}});
  if(result)return result;
 }
 return nativeSpeak(text,opts,s);
}
/** Fixed instruction audio with an explicit tap, status and Stop. No user or lesson-answer text is sent. */
export function hearControl(text, label='Hear directions · Heart'){
 const box=document.createElement('span'),button=document.createElement('button'),status=document.createElement('small');box.className='heart-control';button.type='button';button.className='heart-hear secondary';button.textContent='🔊 '+label;button.setAttribute('aria-pressed','false');status.className='heart-status';status.setAttribute('role','status');box.append(button,status);
 let running=false;
 const finish=(message='')=>{running=false;button.setAttribute('aria-pressed','false');button.textContent='🔊 '+label;status.textContent=message};
 button.onclick=()=>{if(running){cancel();finish();return}const s=settings();if(s.mute||!s.speech||s.speechVolume<=0){finish(blocked()||'Voice is off.');return}
  running=true;button.setAttribute('aria-pressed','true');button.textContent='■ Stop narration';status.textContent='Preparing voice…';
  const r=speak(text,{allowed:()=>box.isConnected,onstart:()=>{if(running)status.textContent='Reading aloud'},onend:()=>finish(),oncancel:()=>finish(),onerror:m=>finish(m||'Voice unavailable. Read the text instead.')});if(!r&&running)finish(blocked()||'Voice unavailable. Read the text instead.');
 };return box;
}
