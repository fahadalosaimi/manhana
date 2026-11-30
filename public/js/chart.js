// Manhana — Charts (SVG), hover tooltip, stat cards with count-up, mini sparklines, the Ramadan night sky.
import { app } from './state.js';
import { $, esc, RM } from './dom.js';
import { num, rtl } from './i18n.js';

let mode='morph';
const chartState=new WeakMap();
const render=(svg,cfg)=>{const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return false;const T=cfg.T;
  const all=cfg.series.flatMap(s=>s.data.map(d=>d.g)).concat((cfg.dots||[]).map(d=>d.g));
  const mL=W<520?36:46,mR=14,mT=22,mB=32,yMin=60,yMax=cfg.yMax||Math.max(260,Math.ceil(Math.max(...all)/40)*40+20);
  const x=t=>rtl()?W-mR-(t/T)*(W-mL-mR):mL+(t/T)*(W-mL-mR),y=g=>mT+(1-(g-yMin)/(yMax-yMin))*(H-mT-mB);
  const xa=Math.min(x(0),x(T)),xb=Math.max(x(0),x(T));
  const path=s=>s.map((d,i)=>(i?'L':'M')+x(d.t).toFixed(1)+' '+y(d.g).toFixed(1)).join('');
  let g=`<rect x="${xa}" y="${y(180)}" width="${xb-xa}" height="${y(70)-y(180)}" fill="${cfg.bandFill}"/>`;
  for(const sh of cfg.shades||[]){const a=x(sh.a),b=x(sh.b);g+=`<rect x="${Math.min(a,b)}" y="${mT}" width="${Math.abs(b-a)}" height="${H-mT-mB}" fill="${sh.fill}"/><text x="${(a+b)/2}" y="${mT+14}" text-anchor="middle">${esc(sh.label)}</text>`}
  for(let v=yMin+20;v<=yMax;v+=W<520?80:40)g+=`<line x1="${xa}" x2="${xb}" y1="${y(v)}" y2="${y(v)}" stroke="${cfg.grid}"/><text x="${mL-6}" y="${y(v)+4}" text-anchor="end">${num(v)}</text>`;
  for(const tk of cfg.ticks(W))g+=`<text x="${x(tk.t)}" y="${H-8}" text-anchor="middle">${esc(tk.l)}</text>`;
  g+=`<line x1="${xa}" x2="${xb}" y1="${y(180)}" y2="${y(180)}" stroke="${cfg.limit}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  for(const s of cfg.series)g+=`<path class="ln" d="${path(s.data)}" fill="none" stroke="${s.color}" stroke-width="${s.w||4}" stroke-linecap="round" stroke-linejoin="round" ${s.dash?`stroke-dasharray="${s.dash}"`:''}/>`;
  for(const d of cfg.dots||[])g+=`<circle cx="${x(d.t)}" cy="${y(d.g)}" r="6" fill="${cfg.dotFill}" stroke="${cfg.halo}" stroke-width="3"/>`;
  if(cfg.peak){const pk=cfg.peak,top=Math.max(...cfg.series.map(s=>(s.data[Math.round(pk.t)]||pk).g));g+=`<circle cx="${x(pk.t)}" cy="${y(pk.g)}" r="6" fill="${cfg.series[0].color}" stroke="${cfg.halo}" stroke-width="3"/><text x="${x(pk.t)}" y="${Math.max(14,y(top)-12)}" text-anchor="middle" style="fill:${cfg.peakInk}">${esc(cfg.peakLabel)}</text>`}
  svg.innerHTML=g;svg._sc={x,y,T,W,H,mT,mB,xa,xb,cfg};return true};
export const drawChart=(svg,cfg)=>{const st=chartState.get(svg)||{};cancelAnimationFrame(st.raf);chartState.set(svg,st);
  const m=RM?'static':mode;
  if(m==='morph'&&st.shown&&st.shown.T===cfg.T){const from=st.shown,t0=performance.now(),dur=650;
    const all=cfg.series.flatMap(s=>s.data.map(d=>d.g)).concat((cfg.dots||[]).map(d=>d.g)),fromMax=from.yMaxUsed,toMax=Math.max(260,Math.ceil(Math.max(...all)/40)*40+20);
    const step=now=>{const k=Math.min(1,(now-t0)/dur),e=1-(1-k)**3,L=(a,b)=>a+(b-a)*e;
      const mix={...cfg,yMax:L(fromMax,toMax),series:cfg.series.map((s,i)=>{const f=(from.series[i]||from.series[0]).data;return{...s,data:s.data.map((d,j)=>({t:d.t,g:L((f[j]||d).g,d.g)}))}}),
        peak:cfg.peak&&from.peak?{t:L(from.peak.t,cfg.peak.t),g:L(from.peak.g,cfg.peak.g)}:cfg.peak};
      render(svg,mix);st.shown={...mix,yMaxUsed:mix.yMax};if(k<1)st.raf=requestAnimationFrame(step);else{st.shown={...cfg,yMaxUsed:toMax}}};
    st.raf=requestAnimationFrame(step);return}
  if(!render(svg,cfg))return;const all=cfg.series.flatMap(s=>s.data.map(d=>d.g)).concat((cfg.dots||[]).map(d=>d.g));st.shown={...cfg,yMaxUsed:Math.max(260,Math.ceil(Math.max(...all)/40)*40+20)};
  if(m==='draw')for(const p of svg.querySelectorAll('.ln')){if(p.getAttribute('stroke-dasharray'))continue;const len=p.getTotalLength();p.style.strokeDasharray=len;p.style.strokeDashoffset=len;p.getBoundingClientRect();p.style.transition='stroke-dashoffset 1s cubic-bezier(.3,.7,.2,1)';p.style.strokeDashoffset=0}};
export const withMode=(m,f)=>{const o=mode;mode=m;try{f()}finally{mode=o}};
// crosshair + tooltip
export const attachHover=(svg,label)=>{const fig=svg.parentElement;const ov=document.createElementNS('http://www.w3.org/2000/svg','svg');ov.setAttribute('class','xh');fig.appendChild(ov);const tip=document.createElement('div');tip.className='tip';fig.appendChild(tip);
  const hide=()=>{ov.innerHTML='';tip.style.opacity=0};
  fig.addEventListener('pointerleave',hide);
  fig.addEventListener('pointermove',e=>{const sc=svg._sc;if(!sc)return;const r=svg.getBoundingClientRect(),px=e.clientX-r.left;if(px<sc.xa||px>sc.xb){hide();return}
    const st=chartState.get(svg),cfg=(st&&st.shown)||sc.cfg;let t=rtl()?(sc.W-14-px)/(sc.xb-sc.xa)*sc.T:(px-sc.xa)/(sc.xb-sc.xa)*sc.T;t=Math.max(0,Math.min(sc.T,Math.round(t)));
    const xx=sc.x(t);let g=`<line x1="${xx}" x2="${xx}" y1="${sc.mT}" y2="${sc.H-sc.mB}" stroke="${cfg.limit}" stroke-opacity=".5" stroke-width="1.5"/>`;let rows='';
    for(const s of cfg.series){const d=s.data[t];if(!d)continue;g+=`<circle cx="${xx}" cy="${sc.y(d.g)}" r="7" fill="${s.color}" stroke="${cfg.halo}" stroke-width="3"/>`;rows+=`<div><i style="background:${s.color}"></i>${esc(s.name||'')} <b style="display:inline">${num(d.g)}</b></div>`}
    ov.innerHTML=g;tip.innerHTML=`<b>${esc(label(t))}</b>${rows}`;const tw=tip.offsetWidth,th=tip.offsetHeight;let lx=xx+16;if(lx+tw>sc.W)lx=xx-16-tw;tip.style.transform=`translate(${Math.max(0,lx)}px,${Math.max(0,Math.min(sc.H-th,e.clientY-r.top-th/2))}px)`;tip.style.opacity=1})};
// count-up stat cards
const counters=new Map();
export const statsHTML=cards=>cards.map((c,i)=>`<div class="stat"><span>${esc(c.l)}</span><b class="${c.cls||''}" data-v="${c.v}" data-suf="${esc(c.suf||'')}" data-pre="${esc(c.pre||'')}">${esc((c.pre||'')+num(c.v)+(c.suf||''))}</b><small>${esc(c.sub)}</small></div>`).join('');
export const countUp=root=>{if(!app.animate||RM)return;let i=0;for(const b of root.querySelectorAll('b[data-v]')){const key=root.id+(i++),to=+b.dataset.v,from=counters.has(key)?counters.get(key):0,t0=performance.now();const step=now=>{const k=Math.min(1,(now-t0)/700),e=1-(1-k)**3;b.textContent=b.dataset.pre+num(from+(to-from)*e)+b.dataset.suf;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step);counters.set(key,to)}};
export const spark=(a,b)=>{const W=300,H=76,all=a.concat(b).map(d=>d.g),lo=Math.min(...all)-5,hi=Math.max(...all)+5;const x=t=>rtl()?W-(t/240)*W:(t/240)*W,y=g=>H-4-(g-lo)/(hi-lo)*(H-8);const p=s=>s.filter((d,i)=>i%4===0).map((d,i)=>(i?'L':'M')+x(d.t).toFixed(1)+' '+y(d.g).toFixed(1)).join('');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${180>lo&&180<hi?`<line x1="0" x2="${W}" y1="${y(180)}" y2="${y(180)}" stroke="var(--hi)" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>`:''}<path d="${p(a)}" fill="none" stroke="var(--date)" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="${p(b)}" fill="none" stroke="var(--me)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`};
// The sky depends only on width and direction (fixed seed), so skip redraws that would produce the same stars.
export const drawSky=()=>{const s=$('sky'),W=s.clientWidth||1200,key=W+(rtl()?'r':'l');if(s._key===key)return;s._key=key;let seed=7,g='';const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<Math.round(W/16);i++){const x=rnd()*W,y=6+rnd()*80,r=rnd()*1.4+.4;g+=`<circle class="${i%3?'':'tw'}" style="animation-delay:${(rnd()*3).toFixed(2)}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(.4+rnd()*.6).toFixed(2)}"/>`}
  const cx=rtl()?Math.max(48,W*.06):W-Math.max(48,W*.06);g+=`<mask id="cres"><rect width="${W}" height="92" fill="#fff"/><circle cx="${cx+(rtl()?10:-10)}" cy="40" r="22" fill="#000"/></mask><circle cx="${cx}" cy="46" r="24" fill="#e8b45a" mask="url(#cres)"/>`;
  s.innerHTML=g};
