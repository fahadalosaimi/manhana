// Manhana — Glucose model: two-compartment gut absorption + Bergman minimal model with glucose-driven insulin secretion.
// Pure functions: no DOM, no storage. Used by the page and by tests/.
import { app } from './state.js';

export const PROFILES={healthy:{Gb:90,SG:0.022,p2:0.035,SI:8e-4,Ib:8,n:0.12,beta:0.13},pre:{Gb:108,SG:0.016,p2:0.025,SI:3e-4,Ib:12,n:0.1,beta:0.06},t2d:{Gb:140,SG:0.012,p2:0.02,SI:1.5e-4,Ib:14,n:0.09,beta:0.035}};
const AG=0.9,TMAX=40;
export const sim=(p0,meals,walks,T,ov)=>{const p=Object.assign({},p0,ov||{});const dt=0.5;let G=p.Gb,X=0,I=p.Ib,Q1=0,Q2=0,E=0;const out=[];const ms=meals.map(m=>({t:m.t,q:m.items.reduce((s,i)=>s+i.carbs*1000*(i.gi/100),0),done:false}));
  for(let k=0;k<=T/dt;k++){const t=k*dt;for(const m of ms)if(!m.done&&t>=m.t){Q1+=m.q;m.done=true}if(k%2===0)out.push({t,g:G});
    const w=walks.find(w=>t>=w.t&&t<w.t+w.dur);const on=w?w.k:0;E+=(on-E)/(on>E?8:30)*dt;const sg=p.SG+0.01*E;const Ra=AG*Q2/TMAX;
    const dQ1=-Q1/TMAX,dQ2=Q1/TMAX-Q2/TMAX,dG=-(sg+X)*G+p.SG*p.Gb+Ra/(1.6*app.weight),dX=-p.p2*X+p.p2*p.SI*(I-p.Ib),dI=-p.n*(I-p.Ib)+p.beta*Math.max(G-p.Gb,0);
    Q1+=dQ1*dt;Q2+=dQ2*dt;G+=dG*dt;X+=dX*dt;I+=dI*dt}return out};
export const peakIn=(s,a,b)=>{let pk=null;for(const d of s)if(d.t>=a&&d.t<=b&&(!pk||d.g>pk.g))pk=d;return pk};
export const minsAbove=s=>s.filter(d=>d.g>180).length;
