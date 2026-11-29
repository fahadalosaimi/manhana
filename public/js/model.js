// Manhana — Glucose model: two-compartment gut absorption + Bergman minimal model with glucose-driven insulin secretion.
// Pure functions: no DOM, no storage. Used by the page and by tests/.
// A profile is {Gb,SG,p2,SI,Ib,n,beta} plus optional weight (kg, default 70): distribution volume is 1.6 dL/kg.

export const PROFILES={healthy:{Gb:90,SG:0.022,p2:0.035,SI:8e-4,Ib:8,n:0.12,beta:0.13},pre:{Gb:108,SG:0.016,p2:0.025,SI:3e-4,Ib:12,n:0.1,beta:0.06},t2d:{Gb:140,SG:0.012,p2:0.02,SI:1.5e-4,Ib:14,n:0.09,beta:0.035}};
const AG=0.9,TMAX=40;
export const sim=(p0,meals,walks,T,ov)=>{const p=Object.assign({weight:70},p0,ov||{});const dt=0.5;let G=p.Gb,X=0,I=p.Ib,Q1=0,Q2=0,E=0;const out=[];const ms=meals.map(m=>({t:m.t,q:m.items.reduce((s,i)=>s+i.carbs*1000*(i.gi/100),0),done:false}));
  for(let k=0;k<=T/dt;k++){const t=k*dt;for(const m of ms)if(!m.done&&t>=m.t){Q1+=m.q;m.done=true}if(k%2===0)out.push({t,g:G});
    const w=walks.find(w=>t>=w.t&&t<w.t+w.dur);const on=w?w.k:0;E+=(on-E)/(on>E?8:30)*dt;const sg=p.SG+0.01*E;const Ra=AG*Q2/TMAX;
    const dQ1=-Q1/TMAX,dQ2=Q1/TMAX-Q2/TMAX,dG=-(sg+X)*G+p.SG*p.Gb+Ra/(1.6*p.weight),dX=-p.p2*X+p.p2*p.SI*(I-p.Ib),dI=-p.n*(I-p.Ib)+p.beta*Math.max(G-p.Gb,0);
    Q1+=dQ1*dt;Q2+=dQ2*dt;G+=dG*dt;X+=dX*dt;I+=dI*dt}return out};
export const peakIn=(s,a,b)=>{let pk=null;for(const d of s)if(d.t>=a&&d.t<=b&&(!pk||d.g>pk.g))pk=d;return pk};
export const minsAbove=s=>s.filter(d=>d.g>180).length;
// Calibration: grid-search 21×21 multipliers of insulin sensitivity (m1) and secretion (m2), with the
// profile's or the measured fasting baseline, to fit meter readings R=[{t,g}] after one meal.
// The search includes the starting point (m1=m2=1), so the result is never worse than the uncalibrated curve.
export const calibrate=(p,items,R)=>{
  const r0=R.find(r=>r.t===0),Gb=r0?r0.g:p.Gb,mae=s=>R.reduce((a,r)=>a+Math.abs(s[r.t].g-r.g),0)/R.length;
  const base=mae(sim(p,[{t:0,items}],[],240));let best={e:base,m1:1,m2:1,Gb:p.Gb};
  for(const g of [...new Set([Gb,p.Gb])])for(let i=0;i<21;i++)for(let j=0;j<21;j++){const m1=0.25*16**(i/20),m2=0.25*16**(j/20);const e=mae(sim({...p,Gb:g},[{t:0,items}],[],240,{SI:p.SI*m1,beta:p.beta*m2}));if(e<best.e)best={e,m1,m2,Gb:g}}
  return{Gb:best.Gb,m1:best.m1,m2:best.m2,base,e:best.e}};
