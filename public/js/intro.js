// Manhana — Intro: the logo builds itself then flies into the nav; Sadu strip decoration.
import { app } from './state.js';
import { $, RM } from './dom.js';
import { S } from './i18n.js';
import { withMode } from './chart.js';
import { drawMain } from './meal.js';

// The whole choreography runs at this speed: K=.5 plays it in about half the time (page visible at ~2 s), same look.
const K=.5;
export const playIntro=(onDone)=>{const sp=$('splash');if(!sp||!sp.animate){onDone&&onDone();return}
  window.__mnIntro=true; // the inline skip handler in index.html hands over to this one
  const ar=app.lang==='ar';$('spWord').textContent=S().brand;$('spTag').textContent=S().tag;$('spSkip').textContent=ar?'تخطي':'Skip';$('spWord').style.clipPath=ar?'inset(0 0 0 100%)':'inset(0 100% 0 0)';
  const W=innerWidth,H=innerHeight;let g='';for(let i=0;i<5;i++){const y=H*(.55+i*.09),a=H*(.18+i*.05);g+=`<path class="ct" d="M${-40} ${y}C${W*.25} ${y} ${W*.35} ${y-a} ${W*.5} ${y-a}S${W*.75} ${y-a*.1} ${W+40} ${y-a*.25}" fill="none" stroke="#e5a92f" stroke-opacity="${.10-i*.015}" stroke-width="${2-i*.25}"/>`}$('spCont').innerHTML=g;
  const sp1=$('spSparks');sp1.innerHTML=Array.from({length:8},(_,i)=>`<path d="M33 12Q33 16 37 16Q33 16 33 20Q33 16 29 16Q33 16 33 12Z" fill="#ffe7a8" opacity="0"/>`).join('');
  const E='cubic-bezier(.2,.8,.2,1)',run=[];const A=(el,k,o)=>{const a=el.animate(k,{fill:'both',easing:E,...o,duration:o.duration*K,delay:(o.delay||0)*K});run.push(a);return a};
  for(const p of $('spCont').querySelectorAll('.ct')){const L=p.getTotalLength();A(p,[{strokeDasharray:L,strokeDashoffset:L},{strokeDasharray:L,strokeDashoffset:0}],{duration:2200,delay:100})}
  A(sp.querySelector('.sp-strip.t rect'),[{transform:'translateX(-40%)'},{transform:'translateX(0)'}],{duration:2600,easing:'linear'});
  A(sp.querySelector('.sp-strip.b rect'),[{transform:'translateX(0)'},{transform:'translateX(-40%)'}],{duration:2600,easing:'linear'});
  A($('spTile'),[{transform:'translate(32px,32px) scale(.4) rotate(-14deg) translate(-32px,-32px)',opacity:0},{transform:'translate(32px,32px) scale(1.06) rotate(2deg) translate(-32px,-32px)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:750,easing:'cubic-bezier(.3,1.4,.5,1)'});
  A($('spBand'),[{opacity:0},{opacity:.16}],{duration:400,delay:380});
  const c=$('spCurve'),L=c.getTotalLength();A(c,[{strokeDasharray:L,strokeDashoffset:L},{strokeDasharray:L,strokeDashoffset:0}],{duration:950,delay:450,easing:'cubic-bezier(.6,0,.2,1)'});
  [...$('spTris').children].forEach((t,i)=>A(t,[{transform:'translateY(9px)',opacity:0},{transform:'none',opacity:1}],{duration:320,delay:600+i*90}));
  A($('spDot'),[{transform:'translate(33px,16px) scale(0) translate(-33px,-16px)'},{transform:'translate(33px,16px) scale(1.5) translate(-33px,-16px)',offset:.6},{transform:'none'}],{duration:480,delay:1250,easing:'cubic-bezier(.3,1.6,.5,1)'});
  A($('spRing'),[{transform:'translate(33px,16px) scale(1) translate(-33px,-16px)',opacity:0},{transform:'translate(33px,16px) scale(1.1) translate(-33px,-16px)',opacity:.9,offset:.05},{transform:'translate(33px,16px) scale(4.2) translate(-33px,-16px)',opacity:0}],{duration:900,delay:1300,easing:'ease-out'});
  [...sp1.children].forEach((p,i)=>{const an=i/8*Math.PI*2,dx=Math.cos(an)*24,dy=Math.sin(an)*24;A(p,[{transform:'translate(0,0) scale(.3)',opacity:0},{transform:`translate(${dx*.6}px,${dy*.6}px) scale(1)`,opacity:1,offset:.4},{transform:`translate(${dx}px,${dy}px) scale(.2) rotate(90deg)`,opacity:0}],{duration:800,delay:1320+i*18,easing:'ease-out'})});
  A($('spSheen'),[{transform:'translateX(0)',opacity:1},{transform:'translateX(110px)',opacity:1}],{duration:750,delay:1500,easing:'cubic-bezier(.45,.05,.3,1)'});
  A($('spWord'),[{clipPath:$('spWord').style.clipPath,transform:'translateY(10px)'},{clipPath:'inset(0 0 0 0)',transform:'none'}],{duration:800,delay:1400});
  A($('spTag'),[{opacity:0,transform:'translateY(10px)',letterSpacing:'.2em'},{opacity:1,transform:'none',letterSpacing:'0em'}],{duration:700,delay:1900});
  let ended=false;const finish=()=>{if(ended)return;ended=true;sp.style.pointerEvents='none';setTimeout(()=>{sp.style.display='none';document.documentElement.classList.remove('splashing')},1200*K);try{sessionStorage.setItem('mn-intro','1')}catch(e){}
    const logo=$('spLogo'),nav=document.querySelector('.brand .mark'),a=logo.getBoundingClientRect(),b=nav.getBoundingClientRect();
    const k=(b.width/(a.width*64/84)),dx=(b.left+b.width/2)-(a.left+a.width/2),dy=(b.top+b.height/2)-(a.top+a.height/2);
    for(const x of run)x.finish();
    logo.animate([{transform:'none'},{transform:`translate(${dx}px,${dy}px) scale(${k})`}],{duration:700*K,easing:'cubic-bezier(.6,0,.2,1)',fill:'forwards'});
    for(const el of [$('spWord'),$('spTag'),$('spSkip'),$('spCont')])el.animate([{opacity:1},{opacity:0}],{duration:300*K,fill:'forwards'});
    sp.querySelector('.sp-strip.t').animate([{transform:'none'},{transform:'translateY(-100%)'}],{duration:500*K,fill:'forwards',easing:E});
    sp.querySelector('.sp-strip.b').animate([{transform:'none'},{transform:'translateY(100%)'}],{duration:500*K,fill:'forwards',easing:E});
    const fade=sp.animate([{opacity:1},{opacity:0}],{duration:450*K,delay:450*K,fill:'forwards'});
    setTimeout(()=>document.documentElement.classList.remove('splashing'),500*K);
    fade.onfinish=()=>{sp.style.display='none';logo.getAnimations().forEach(x=>x.cancel());onDone&&onDone()}};
  const t=setTimeout(finish,3000*K);sp.onclick=()=>{clearTimeout(t);finish()};
  const key=e=>{if(e.key==='Escape'||e.key==='Enter'||e.key===' '){removeEventListener('keydown',key);clearTimeout(t);finish()}};addEventListener('keydown',key)};
// Reduced motion: on the plain background (there from the first frame, so the page never flashes), the finished
// logo, word and tagline fade in, then the whole screen fades out. About 1 s; nothing moves or draws.
export const playCalm=(onDone)=>{const sp=$('splash');if(!sp||!sp.animate){onDone&&onDone();return}
  window.__mnIntro=true;
  $('spWord').textContent=S().brand;$('spTag').textContent=S().tag;$('spSkip').textContent=app.lang==='ar'?'تخطي':'Skip';
  $('spWord').style.clipPath='none';$('spTag').style.opacity=1;$('spBand').setAttribute('opacity','.16');$('spCont').innerHTML='';
  const stage=sp.querySelector('.stage'),show=stage.animate([{opacity:0},{opacity:1,offset:.3},{opacity:1}],{duration:1000,easing:'linear',fill:'forwards'});
  const fade=sp.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:1000,easing:'linear',fill:'forwards'});
  let ended=false;const key=e=>{if(e.key==='Escape'||e.key==='Enter'||e.key===' ')finish()};
  const finish=()=>{if(ended)return;ended=true;removeEventListener('keydown',key);show.cancel();fade.cancel();sp.style.display='none';document.documentElement.classList.remove('splashing');try{sessionStorage.setItem('mn-intro','1')}catch(e){}onDone&&onDone()};
  fade.onfinish=finish;sp.onclick=finish;addEventListener('keydown',key)};
export const replayIntro=()=>{const sp=$('splash');if(!sp)return;scrollTo({top:0});document.documentElement.classList.add('splashing');sp.style.display='grid';sp.style.pointerEvents='';sp.getAnimations({subtree:true}).forEach(a=>a.cancel());(RM?playCalm:playIntro)(()=>withMode('draw',drawMain))};
export const decorateSadu=()=>{let n=0;for(const sv of document.querySelectorAll('svg.sadu')){n++;sv.querySelectorAll('.deco').forEach(e=>e.remove());const W=sv.clientWidth||1200,H=sv.clientHeight||26,id='sh'+n;let seed=n*97+13;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  let g=`<g class="deco"><defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#ffd27a" stop-opacity="0"/><stop offset=".5" stop-color="#ffe7a8" stop-opacity=".95"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></linearGradient></defs><rect class="sheen" x="0" y="0" width="${Math.round(W*.18)}" height="${H}" fill="url(#${id})" style="animation-delay:${(n*1.3).toFixed(1)}s"/>`;
  const k=Math.max(3,Math.round(W/170));for(let i=0;i<k;i++){const x=(i+.5)*W/k+(rnd()-.5)*60,y=H*(.3+rnd()*.4),r=Math.min(H*.55,9);g+=`<path class="spark" d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z" fill="#fff4cf" style="animation-delay:${(rnd()*2.6).toFixed(2)}s"/>`}
  sv.insertAdjacentHTML('beforeend',g+'</g>')}};
