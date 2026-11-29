// Manhana — Swaps and tips: local suggestions or AI proposals, each re-simulated and kept only if it lowers the peak.
import { app } from './state.js';
import { $, esc, RM } from './dom.js';
import { num, S, tr } from './i18n.js';
import { peakIn, PROFILES, sim } from './model.js';
import { spark } from './chart.js';

export const markSug=()=>{for(const c of document.querySelectorAll('.sug')){const on=app.altOverride&&app.altOverride.i===+c.dataset.i;c.classList.toggle('on',on);const b=c.querySelector('button');if(b)b.textContent=on?S().sgShown:S().sgShow}};
export const localSugs=()=>{const l=S().loc,out=[],big=[...app.items].sort((a,b)=>b.carbs-a.carbs)[0];const isDate=it=>/^study|avg/.test(it.source)||/تمر|date/i.test(it.name);
  if(app.items.some(it=>isDate(it)&&it.gi>45))out.push({title:l.swapDates,why:l.swapDatesW,kind:'swap',items:app.items.map(it=>isDate(it)?{...it,name:app.lang==='ar'?'تمر سكري':'Sukkari dates',gi:43.4,source:'study'}:it),walk:0});
  const dt=app.items.find(it=>isDate(it)&&it.carbs>14);if(dt)out.push({title:l.fewer,why:l.fewerW,kind:'portion',items:app.items.map(it=>it===dt?{...it,carbs:14,qty:app.lang==='ar'?'٢ حبات':'2 dates'}:it),walk:0});
  if(big&&big.carbs>0)out.push({title:l.half.replace('{f}',big.name),why:l.halfW.replace('{f}',big.name),kind:'portion',items:app.items.map(it=>it===big?{...it,carbs:it.carbs/2}:it),walk:0});
  const rice=app.items.find(it=>/رز|أرز|كبسة|مندي|rice|kabsa/i.test(it.name));if(rice)out.push({title:l.brown,why:l.brownW,kind:'swap',items:app.items.map(it=>it===rice?{...it,name:app.lang==='ar'?'رز بني':'Brown rice',gi:55,source:'table'}:it),walk:0});
  out.push({title:l.walk,why:l.walkW,kind:'walk',items:app.items.slice(),walk:30});
  if(big&&big.carbs>0)out.push({title:l.combo.replace('{f}',big.name),why:l.comboW,kind:'combo',items:app.items.map(it=>it===big?{...it,carbs:it.carbs/2}:it),walk:15});
  return out};
export const renderSugs=()=>{const p=PROFILES[app.profile],base=sim(p,[{t:0,items:app.items}],[],240),pk0=peakIn(base,0,240).g;
  const scored=app.sugs.map((sg,i)=>{const c=sim(p,[{t:0,items:sg.items}],sg.walk?[{t:15,dur:sg.walk,k:1}]:[],240);return{...sg,i,curve:c,pk:peakIn(c,0,240).g,drop:pk0-peakIn(c,0,240).g}}).filter(x=>x.drop>0.5).sort((a,b)=>b.drop-a.drop);
  app.sugs=scored;if(!scored.length){$('sugs').innerHTML=`<p class="note">${esc(S().sgNone)}</p>`;return}
  const K={swap:S().kSwap,portion:S().kPortion,walk:S().kWalk,combo:S().kCombo};
  $('sugs').innerHTML=scored.map((x,j)=>`<div class="sug ${j===0?'best':''}" data-i="${x.i}">${j===0?`<span class="badge">${esc(S().sgBest)}</span>`:''}<span class="kind">${esc(K[x.kind])}${x.walk?' · '+esc(tr('sgWalk',{m:num(x.walk)})):''}</span><h3>${esc(x.title)}</h3><p class="note" style="margin:0">${esc(x.why)}</p>${spark(base,x.curve)}<div class="delta"><b>−${num(x.drop)}</b><span>${esc(x.drop<8?S().sgSmall+' · ':'')}${esc(tr('sgPeak',{a:num(x.pk),b:num(pk0)}))}</span></div><button type="button" data-i="${x.i}">${esc(S().sgShow)}</button></div>`).join('');
  if(!RM)for(const [j,c] of [...$('sugs').children].entries()){c.animate([{opacity:0,transform:'translateY(18px) scale(.97)'},{opacity:1,transform:'none'}],{duration:520,delay:j*80,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'})}
  markSug()};
