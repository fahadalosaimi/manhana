// Manhana — Ramadan day: iftar and suhoor over 24 hours, split iftar and taraweeh walk.
import { app } from './state.js';
import { $ } from './dom.js';
import { num, S, tr } from './i18n.js';
import { minsAbove, peakIn, PROFILES, sim } from './model.js';
import { countUp, drawChart, statsHTML } from './chart.js';

const START=16*60;
const toMin=v=>{const [h,m]=v.split(':').map(Number);let t=h*60+m-START;if(t<0)t+=1440;return t};
export const clock=t=>{const m=(t+START)%1440,h=Math.floor(m/60),mm=m%60;return(app.lang==='ar'?num(h)+':'+(mm<10?'٠':'')+num(mm):String(h).padStart(2,'0')+':'+String(mm).padStart(2,'0'))};
export const drawRam=()=>{const p=PROFILES[app.profile];const tI=toMin($('tIft').value||'18:00'),tS=toMin($('tSuh').value||'04:00');
  const plan=sim(p,[{t:tI,items:[...app.ram.ift,...app.ram.main]},{t:tS,items:app.ram.suh}],[],1440);
  const alt=sim(p,[{t:tI,items:app.ram.ift},{t:$('rSplit').checked?tI+40:tI,items:app.ram.main},{t:tS,items:app.ram.suh}],$('rWalk').checked?[{t:tI+120,dur:40,k:0.6}]:[],1440);
  const pk=peakIn(plan,tI,tS),pk2=peakIn(alt,tI,tS),pS=peakIn(plan,tS,Math.min(1440,tS+300));
  drawChart($('ramChart'),{T:1440,series:[{data:plan,color:'#e0a26c',name:S().lgPlan},{data:alt,color:'#93b8d6',dash:'8 5',w:3,name:S().lgPlan2}],peak:pk,peakLabel:tr('peakL',{v:num(pk.g)}),
    shades:[{a:Math.min(1440,tS+60),b:1440,fill:'rgba(232,180,90,.08)',label:S().fast}],bandFill:'rgba(255,255,255,.05)',grid:'#2a3360',limit:'#ff7d8e',dotFill:'#fff',halo:'#121a3a',peakInk:'#f4efe4',
    ticks:W=>[0,240,480,720,960,1200,1440].filter((t,i)=>W>=620||i%2===0).map(t=>({t,l:clock(t)}))});
  $('ramFigs').innerHTML=statsHTML([{l:S().rmPeak,v:pk.g,sub:tr('rmPeakS',{h:clock(pk.t)}),cls:pk.g>180?'hi':''},{l:S().rmPeak2,v:pk2.g,sub:tr('rmPeak2S',{d:num(Math.max(0,pk.g-pk2.g))})},{l:S().rmAbove,v:minsAbove(plan),suf:' '+S().min,sub:S().rmAboveS},{l:S().rmSuh,v:pS.g,sub:tr('rmPeakS',{h:clock(pS.t)})}]);
  for(const b of $('ramFigs').querySelectorAll('b.hi'))b.style.color='#ff7d8e';countUp($('ramFigs'))};
