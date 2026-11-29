// Manhana — Main meal: read the meal, draw the curve and stats, the "what if" switches, calibration from meter readings.
import { app } from './state.js';
import { $, esc } from './dom.js';
import { num, S, tr } from './i18n.js';
import { minsAbove, peakIn, PROFILES, sim } from './model.js';
import { parse, parseStatus } from './ai.js';
import { countUp, drawChart, statsHTML } from './chart.js';
import { localSugs, renderSugs } from './suggest.js';

export const READ_T=[0,30,60,120,180],EXAMPLE={0:146,30:190,60:247,120:241,180:196};
const readings=()=>READ_T.map(t=>({t,g:+$('r'+t).value})).filter(r=>r.g>=40&&r.g<=500);
const whatIf=()=>app.altOverride?app.altOverride.items:app.items.map(it=>({...it,carbs:it.carbs*($('wHalf').checked?0.5:1),gi:$('wSwap').checked&&(/^study|avg/.test(it.source)||/تمر|date/i.test(it.name))?43.4:it.gi}));
export const drawMain=()=>{const p=PROFILES[app.profile];const A=sim(p,[{t:0,items:app.items}],[],240),B=sim(p,[{t:0,items:whatIf()}],app.altOverride?(app.altOverride.walk?[{t:15,dur:app.altOverride.walk,k:1}]:[]):($('wWalk').checked?[{t:15,dur:15,k:1}]:[]),240);
  const M=app.fitted?sim({...p,Gb:app.fitted.Gb},[{t:0,items:app.items}],[],240,{SI:p.SI*app.fitted.m1,beta:p.beta*app.fitted.m2}):null;
  const series=[{data:A,color:'var(--date)',name:S().lgMeal},{data:B,color:'var(--b)',dash:'8 5',w:3,name:S().lgAlt}];if(M)series.push({data:M,color:'var(--me)',name:S().lgMe});
  const pk=peakIn(A,0,240);
  drawChart($('chart'),{T:240,series,dots:app.fitted?readings():[],peak:pk,peakLabel:tr('peakL',{v:num(pk.g)}),bandFill:'color-mix(in srgb,var(--date) 8%,transparent)',grid:'var(--line)',limit:'var(--hi)',dotFill:'var(--ink)',halo:'var(--sand)',peakInk:'var(--ink)',
    ticks:W=>[0,60,120,180,240].filter((t,i)=>W>=520||i%2===0).map(t=>({t,l:t?tr('hr',{h:num(t/60)}):S().eat}))});
  const pB=peakIn(B,0,240),carbs=app.items.reduce((s,i)=>s+i.carbs,0),above=minsAbove(A);
  const cards=[{l:S().stPeak,v:pk.g,sub:tr('stPeakS',{m:num(pk.t),c:num(carbs)}),cls:pk.g>180?'hi':''},{l:S().stAbove,v:above,suf:' '+S().min,sub:tr('stAboveS',{v:num(A[120].g)}),cls:above?'hi':'ok'},{l:S().stAlt,v:pB.g,sub:tr('stAltS',{d:num(Math.max(0,pk.g-pB.g))}),cls:pB.g>180?'hi':'ok'}];
  if(M){const pM=peakIn(M,0,240);cards.push({l:S().stMe,v:pM.g,sub:S().stMeS,cls:pM.g>180?'hi':''})}
  $('figs').innerHTML=statsHTML(cards);countUp($('figs'));
  app.lastSay=S().say({peak:Math.round(pk.g),at:Math.round(pk.t),above,alt:Math.round(pB.g)})};
export const renderItems=()=>{$('items').innerHTML=app.items.length?app.items.map((it,i)=>`<tr><td>${esc(it.name)}<div class="msub">${esc(it.qty)} · <span class="tag ${/^study/.test(it.source)?'s':''}">${esc(S().src[it.source])}</span></div></td><td>${esc(it.qty)}</td><td class="n"><input type="number" min="0" max="300" data-i="${i}" data-f="carbs" value="${Math.round(it.carbs)}" aria-label="${esc(S().thCarb+' '+it.name)}"></td><td class="n"><input type="number" min="0" max="110" data-i="${i}" data-f="gi" value="${+(+it.gi).toFixed(1)}" aria-label="${esc(S().thGi+' '+it.name)}"></td><td><span class="tag ${/^study/.test(it.source)?'s':''}">${esc(S().src[it.source])}</span></td></tr>`).join(''):`<tr><td colspan="5" class="note">${esc(S().noItems)}</td></tr>`};
let parsedBy='ex';
export const run=async()=>{const text=$('mealTxt').value.trim();if(!text){$('status').textContent=S().stEmpty;return}
  app.fitted=null;$('fitOut').innerHTML='';$('go').disabled=true;$('status').textContent=S().stReading;
  const r=await parse(text,$('status'));app.items=r.items;parsedBy=r.by;$('go').disabled=false;$('status').textContent=parseStatus(r);
  app.altOverride=null;app.sugs=localSugs();renderSugs();$('sgStatus').textContent='';
  $('parsedBy').textContent=r.by==='ai'?S().byAI:S().byLocal;renderItems();drawMain();$('fitNote').textContent=S().calEx};
export const fit=()=>{const p=PROFILES[app.profile],R=readings();if(R.length<2){$('fitNote').textContent=S().calNeed;return}
  const r0=R.find(r=>r.t===0),Gb=r0?r0.g:p.Gb,mae=s=>R.reduce((a,r)=>a+Math.abs(s[r.t].g-r.g),0)/R.length;
  const base=mae(sim(p,[{t:0,items:app.items}],[],240));let best={e:base,m1:1,m2:1,Gb:p.Gb};
  for(const g of [...new Set([Gb,p.Gb])])for(let i=0;i<21;i++)for(let j=0;j<21;j++){const m1=0.25*16**(i/20),m2=0.25*16**(j/20);const e=mae(sim({...p,Gb:g},[{t:0,items:app.items}],[],240,{SI:p.SI*m1,beta:p.beta*m2}));if(e<best.e)best={e,m1,m2,Gb:g}}
  app.fitted={Gb:best.Gb,m1:best.m1,m2:best.m2,base,e:best.e,n:R.length};showFit();drawMain()};
export const showFit=()=>{if(!app.fitted){$('fitOut').innerHTML='';return}const f=app.fitted;$('fitOut').innerHTML=statsHTML([{l:S().fBefore,v:f.base,sub:S().fUnit},{l:S().fAfter,v:f.e,sub:S().fUnit,cls:'ok'},{l:S().fGain,v:f.base>0?(1-f.e/f.base)*100:0,suf:app.lang==='ar'?'٪':'%',sub:tr('fOn',{n:num(f.n)}),cls:'ok'}]);countUp($('fitOut'));$('fitNote').textContent=S().calDone};
