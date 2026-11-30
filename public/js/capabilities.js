// Manhana — Capabilities: AI, voice in and voice out. Claude artifact capabilities when present, else the public API and Web Speech.
import { app } from './state.js';
import { $ } from './dom.js';
import { S } from './i18n.js';
import { run } from './meal.js';

let ttsFn=null;
// The mic and listen buttons hold their place from the first paint (class "pending" = invisible); once support is
// known they are shown or removed, so the row under them does not jump (layout shift).
const reveal=(el,on)=>{el.classList.remove('pending');el.hidden=!on};
const bootPublic=async()=>{
  // feature checks first and synchronously (same frame as the first draw); the network check for the AI comes after
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  reveal($('mic'),!!SR);reveal($('listen'),!!window.speechSynthesis);
  if(SR){const mic=$('mic');let rec=null;
    // Speech recognition exists in some browsers that cannot actually run it (e.g. Safari with Siri off):
    // then hide the button and say so, instead of a button that does nothing. Typed text is kept if nothing was heard.
    const unavailable=()=>{mic.hidden=true;$('status').textContent=S().micNA};
    mic.addEventListener('click',()=>{if(rec){rec.stop();return}const before=$('mealTxt').value;let heard=false;
      rec=new SR();rec.lang=app.lang==='ar'?'ar-SA':'en-US';rec.interimResults=true;$('mealTxt').value='';mic.classList.add('on');mic.textContent=S().micStop;
      rec.onresult=e=>{heard=true;let fin='',part='';for(const r of e.results)(r.isFinal?(fin+=r[0].transcript+' '):(part+=r[0].transcript));$('mealTxt').value=fin.trim();$('status').textContent=part?'… '+part:''};
      rec.onerror=e=>{if(['service-not-allowed','language-not-supported','audio-capture'].includes(e.error))unavailable();else $('status').textContent=e.error==='not-allowed'?S().micNo:S().micErr};
      rec.onend=()=>{rec=null;mic.classList.remove('on');mic.textContent=S().mic;if(!heard){$('mealTxt').value=before;return}if($('mealTxt').value.trim())run()};
      try{rec.start()}catch(e){rec=null;mic.classList.remove('on');mic.textContent=S().mic;$('mealTxt').value=before;unavailable()}})}
  if(window.speechSynthesis){const b=$('listen');
    b.addEventListener('click',()=>{if(speechSynthesis.speaking){speechSynthesis.cancel();b.textContent=S().listen;return}const u=new SpeechSynthesisUtterance(app.lastSay);u.lang=app.lang==='ar'?'ar-SA':'en-US';const v=speechSynthesis.getVoices().find(v=>v.lang&&v.lang.startsWith(app.lang==='ar'?'ar':'en'));if(v)u.voice=v;u.onend=()=>{b.textContent=S().listen};b.textContent=S().listenStop;speechSynthesis.speak(u)})}
  try{const r=await fetch('/api/ai',{method:'GET'});if(r.ok){const j=await r.json();if(j&&j.ok)app.aiMode='server'}}catch(e){}};
export const boot=async()=>{if(!window.claude||!window.claude.use){bootPublic();return}
  try{app.sampleFn=await window.claude.use('sample')}catch(e){app.sampleFn=null}
  let d=null;try{d=await window.claude.use('dictation')}catch(e){d=null}
  reveal($('mic'),!!d);
  if(d){const mic=$('mic');let on=false;
    d.onPartial(({text})=>{$('status').textContent='… '+text});
    d.onFinal(({text})=>{const m=$('mealTxt');m.value=(m.value?m.value+' ':'')+text;$('status').textContent=''});
    d.onState(({state})=>{on=state==='listening';mic.classList.toggle('on',on);mic.textContent=on?S().micStop:S().mic;if(!on&&$('mealTxt').value.trim())run()});
    mic.addEventListener('click',()=>{if(on){d.stop().catch(()=>{});return}$('mealTxt').value='';d.start().catch(e=>{$('status').textContent=e&&e.code==='not_granted'?S().micNo:S().micErr})})}
  try{ttsFn=await window.claude.use('tts')}catch(e){ttsFn=null}
  reveal($('listen'),!!ttsFn);
  if(ttsFn){const b=$('listen');let speaking=false;
    ttsFn.onState(({state})=>{speaking=state==='speaking';b.textContent=speaking?S().listenStop:S().listen});
    b.addEventListener('click',()=>{if(speaking){ttsFn.stop();return}ttsFn.speak(app.lastSay,app.lang==='en'?{language:'en'}:{}).catch(e=>{if(e&&e.code==='not_granted')b.hidden=true})})}};
