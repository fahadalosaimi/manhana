// Manhana — Entry point: restores saved settings, wires every control and draws the first frame (same order as the single-file page).
import { app } from './state.js';
import { $, RM } from './dom.js';
import { L, num, S, tr } from './i18n.js';
import { PROFILES } from './model.js';
import { aiOn, aiSugs, parse, parseStatus } from './ai.js';
import { attachHover, countUp, drawSky, withMode } from './chart.js';
import { drawMain, fit, run, showFit } from './meal.js';
import { localSugs, markSug, renderSugs } from './suggest.js';
import { clock, drawRam } from './ramadan.js';
import { applyLang, applyTheme } from './settings.js';
import { decorateSadu, playCalm, playIntro, replayIntro } from './intro.js';
import { drawDots, ioP, onScroll, pages, setNavH } from './nav.js';
import { boot } from './capabilities.js';

try{app.lang=localStorage.getItem('mn-lang')||app.lang;app.theme=localStorage.getItem('mn-theme')||app.theme;if(!['auto','light','dark'].includes(app.theme))app.theme='auto';app.profile=localStorage.getItem('mn-profile')||app.profile;if(localStorage.getItem('mn-big')==='1')document.body.classList.add('big')}catch(e){}
if(!L[app.lang])app.lang='ar';
if(!PROFILES[app.profile])app.profile='t2d';
try{const w=+localStorage.getItem('mn-wt');if(w>=30&&w<=200)app.weight=w}catch(e){}
$('items').addEventListener('input',e=>{const el=e.target;if(!el.dataset.f)return;app.items[+el.dataset.i][el.dataset.f]=Math.max(0,+el.value||0);app.fitted=null;$('fitOut').innerHTML='';app.animate=false;drawMain();app.animate=true});
for(const id of['wHalf','wWalk','wSwap'])$(id).addEventListener('change',()=>{app.altOverride=null;markSug();drawMain()});
$('go').addEventListener('click',run);
$('chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('mealTxt').value=b.textContent;run()});
$('fit').addEventListener('click',fit);
$('sugs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=app.sugs.find(s=>s.i===+b.dataset.i);if(!x)return;app.altOverride={i:x.i,items:x.items,walk:x.walk};markSug();drawMain();$('top').scrollIntoView({behavior:RM?'auto':'smooth'})});
$('sgGo').addEventListener('click',async()=>{$('sgGo').disabled=true;$('sgStatus').textContent=S().sgBusy;let by='local';
  try{if(aiOn()){const r=await aiSugs();if(r.length){app.sugs=r;by='ai'}else app.sugs=localSugs()}else app.sugs=localSugs()}catch(e){app.sugs=localSugs();if(e&&e.code==='not_granted')app.sampleFn=null}
  app.altOverride=null;renderSugs();$('sgStatus').textContent=by==='ai'?S().sgDoneAI:S().sgDoneLocal;$('sgGo').disabled=false});
$('ramGo').addEventListener('click',async()=>{$('ramGo').disabled=true;$('ramStatus').textContent=S().stReading;
  const read=[];
  for(const [k,id] of [['ift','rIft'],['main','rMain'],['suh','rSuh']]){const t=$(id).value.trim();const r=await parse(t||'-',$('ramStatus'));app.ram[k]=r.items;if(t)read.push(r)}
  // "Done" only if the AI read every meal that was typed; otherwise say the dictionary was used (or that the AI was busy)
  $('ramGo').disabled=false;$('ramStatus').textContent=parseStatus(read.find(r=>r.why==='rate')||read.find(r=>r.by!=='ai')||{by:'ai'});drawRam()});
for(const id of['rSplit','rWalk','tIft','tSuh'])$(id).addEventListener('change',drawRam);
$('bLang').addEventListener('click',()=>{app.lang=app.lang==='ar'?'en':'ar';try{localStorage.setItem('mn-lang',app.lang)}catch(e){}applyLang()});
$('bTheme').addEventListener('click',()=>{{const m=getComputedStyle(document.body).backgroundColor.match(/\d+/g)||[255,255,255];app.theme=(+m[0]+ +m[1]+ +m[2])<300?'light':'dark'};try{localStorage.setItem('mn-theme',app.theme)}catch(e){}applyTheme();app.animate=false;withMode('static',()=>{drawMain();drawRam()});app.animate=true});
$('bFont').addEventListener('click',()=>{const on=document.body.classList.toggle('big');$('bFont').setAttribute('aria-pressed',on);$('bFont').textContent=on?'أ−':'أ+';try{localStorage.setItem('mn-big',on?'1':'0')}catch(e){}});
$('wt').value=app.weight;
$('wt').addEventListener('change',()=>{const w=Math.round(+$('wt').value);if(!(w>=30&&w<=200)){$('wt').value=app.weight;return}app.weight=w;try{localStorage.setItem('mn-wt',w)}catch(e){}app.fitted=null;showFit();$('fitNote').textContent=S().calEx;app.altOverride=null;app.sugs=localSugs();renderSugs();drawMain();drawRam()});
$('profiles').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;app.profile=b.dataset.p;try{localStorage.setItem('mn-profile',app.profile)}catch(err){}for(const x of $('profiles').children)x.setAttribute('aria-pressed',x.dataset.p===app.profile);app.fitted=null;showFit();$('fitNote').textContent=S().calEx;drawMain();drawRam()});
if(document.body.classList.contains('big')){$('bFont').setAttribute('aria-pressed','true');$('bFont').textContent='أ−'}
// redraw a chart only when its size really changed (the first callback fires at the size it was just drawn at)
const sameSize=svg=>svg._sc&&svg._sc.W===svg.clientWidth&&svg._sc.H===svg.clientHeight;
const roM=new ResizeObserver(()=>{if(sameSize($('chart')))return;app.animate=false;withMode('static',drawMain);app.animate=true});
roM.observe($('chart'));
const roR=new ResizeObserver(()=>{drawSky();if(sameSize($('ramChart')))return;app.animate=false;withMode('static',drawRam);app.animate=true});
roR.observe($('ramChart'));
applyLang();
attachHover($('chart'),t=>t?tr('tipAfter',{m:num(t)}):S().eat);
attachHover($('ramChart'),t=>clock(t));
// first draws: curve draws itself (after the intro, if it plays)
if($('splash')){(RM?playCalm:playIntro)(()=>withMode('draw',drawMain))}else withMode('draw',drawMain);
document.querySelector('.brand').addEventListener('click',e=>{if(!$('splash'))return;e.preventDefault();replayIntro()});
decorateSadu();
addEventListener('resize',()=>{clearTimeout(window.__sd);window.__sd=setTimeout(decorateSadu,200)});
drawDots();
$('bLang').addEventListener('click',drawDots);
if(!RM&&'IntersectionObserver' in window){
  document.documentElement.classList.add('anim');
  for(const p of pages){let i=0;for(const el of p.querySelectorAll('h1,h2,.lead,.ask,.row,.fig,.legend,.figs,.step,.gloss>div,.panel,.warn,.scroll')){if(el.closest('.rv'))continue;el.classList.add('rv');el.style.setProperty('--d',Math.min(i++,6)*0.07+'s')}}
  const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}},{threshold:.12});
  for(const el of document.querySelectorAll('.rv'))io.observe(el);
  let ramDrawn=false;const ioR=new IntersectionObserver(es=>{if(es[0].isIntersecting&&!ramDrawn){ramDrawn=true;withMode('draw',drawRam);countUp($('ramFigs'))}},{threshold:.3});ioR.observe($('ramChart'));
  for(const el of document.querySelectorAll('.step')){el.classList.add('tilt');el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=el.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(700px) rotateX(${(-dy*8).toFixed(2)}deg) rotateY(${(dx*8).toFixed(2)}deg) translateY(-4px)`});el.addEventListener('pointerleave',()=>{el.style.transform=''})}
  document.addEventListener('pointermove',e=>{const b=e.target.closest&&e.target.closest('.stat');if(!b||e.pointerType!=='mouse')return;const r=b.getBoundingClientRect(),dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;b.style.transition='transform .25s';b.style.transform=`perspective(600px) rotateX(${(-dy*6).toFixed(2)}deg) rotateY(${(dx*6).toFixed(2)}deg)`;b.onpointerleave=()=>{b.style.transform=''}});
}
for(const p of pages)ioP.observe(p);
setNavH();
// the nav's height changes when the web fonts arrive, with the language, the text size and the width
new ResizeObserver(setNavH).observe(document.querySelector('nav'));
addEventListener('scroll',onScroll,{passive:true});
onScroll();
boot();
