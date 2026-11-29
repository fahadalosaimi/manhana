// Manhana — Page dots, nav height and the scroll progress bar.
import { $, esc, RM } from './dom.js';
import { S } from './i18n.js';

export const pages=[...document.querySelectorAll('.page')];
const dotKeys={top:'navMeal',how:'navHow',tune:'dotTune',swap:'dotSwap',ramadan:'navRam',dates:'dotDates'};
export const drawDots=()=>{$('dots').innerHTML=pages.map(p=>`<a href="#${p.id}" data-p="${p.id}"><span>${esc(S()[dotKeys[p.id]])}</span></a>`).join('')};
export const ioP=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)for(const a of $('dots').children)a.classList.toggle('on',a.dataset.p===e.target.id)},{rootMargin:'-45% 0px -45% 0px'});
export const setNavH=()=>document.documentElement.style.setProperty('--navh',(document.querySelector('nav').offsetHeight+8)+'px');
let ticking=false;
export const onScroll=()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;const h=document.documentElement,max=h.scrollHeight-innerHeight;$('prog').style.transform=`scaleX(${max>0?(scrollY/max).toFixed(4):0})`;
  if(!RM){const sec=$('ramadan'),r=sec.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)$('sky').style.transform=`translateY(${(-r.top*0.25).toFixed(1)}px)`}})};
