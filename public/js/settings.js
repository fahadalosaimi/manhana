// Manhana — Language, theme and the controls that re-render everything.
import { app } from './state.js';
import { $, esc } from './dom.js';
import { num, S, tr } from './i18n.js';
import { PROFILES } from './model.js';
import { DATES, localParse, nameOf, SRCS } from './foods.js';
import { drawSky } from './chart.js';
import { drawMain, EXAMPLE, fit, READ_T, renderItems } from './meal.js';
import { localSugs, renderSugs } from './suggest.js';
import { drawRam } from './ramadan.js';

export const applyLang=()=>{const s=S();document.documentElement.lang=app.lang;document.documentElement.dir=s.dir;document.title=app.lang==='ar'?'منحنى':'Manhana';
  for(const el of document.querySelectorAll('[data-t]')){const v=s[el.dataset.t];if(typeof v==='string')el.textContent=v}
  for(const el of document.querySelectorAll('[data-ta]'))el.setAttribute('aria-label',s[el.dataset.ta]);
  $('bLang').textContent=app.lang==='ar'?'EN':'ع';$('bLang').setAttribute('aria-label',app.lang==='ar'?'EN · English':'ع · العربية');$('bLang').lang=app.lang==='ar'?'en':'ar';
  $('profiles').innerHTML=Object.keys(PROFILES).map(k=>`<button type="button" data-p="${k}" aria-pressed="${k===app.profile}">${esc(s.pf[k])}</button>`).join('');
  $('readings').innerHTML=READ_T.map(t=>`<div><label for="r${t}">${esc(t?tr('rdT',{m:num(t)}):s.rd0)}</label><input id="r${t}" type="number" inputmode="numeric" min="40" max="500" value="${EXAMPLE[t]}"></div>`).join('');
  $('gi').innerHTML=`<thead><tr><th>${esc(S().thFood)}</th><th><span class="sr">${esc(S().thBar)}</span></th><th class="n">${esc(S().thGi)}</th><th>${esc(S().thSrc)}</th></tr></thead><tbody>`+DATES.map(d=>`<tr><td>${esc(nameOf(d))}</td><td style="width:34%"><div style="height:10px;border-radius:5px;background:${d.gi>=55?'var(--date)':'color-mix(in srgb,var(--date) 55%,transparent)'};width:${(d.gi/74.6*100).toFixed(1)}%"></div></td><td class="n">${d.gi.toLocaleString(app.lang==='ar'?'ar-SA':'en-US',{maximumFractionDigits:1})}</td><td><a class="note" href="${SRCS[d.c].url}">${esc(SRCS[d.c][app.lang])}</a></td></tr>`).join('')+'</tbody>';
  $('chips').innerHTML=s.chipsL.map(c=>`<button type="button">${esc(c)}</button>`).join('');
  $('mealTxt').value=s.ex.meal;$('rIft').value=s.ex.ift;$('rMain').value=s.ex.main;$('rSuh').value=s.ex.suh;
  app.items=localParse(s.ex.meal);app.ram={ift:localParse(s.ex.ift),main:localParse(s.ex.main),suh:localParse(s.ex.suh)};app.fitted=null;
  $('parsedBy').textContent=s.byEx;$('status').textContent='';$('ramStatus').textContent='';$('fitNote').textContent=s.calEx;
  applyTheme();renderItems();drawSky();app.altOverride=null;app.sugs=localSugs();drawMain();fit();drawRam();renderSugs();$('sgStatus').textContent=''};
export const applyTheme=()=>{const r=document.documentElement;if(app.theme==='auto')r.removeAttribute('data-mn-theme');else r.setAttribute('data-mn-theme',app.theme);
  const ic={auto:'<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor"/></svg>',light:'<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 1v2M10 17v2M1 10h2M17 10h2M3.6 3.6l1.4 1.4M15 15l1.4 1.4M3.6 16.4 5 15M15 5l1.4-1.4"/></g></svg>',dark:'<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M15 13.5A7 7 0 0 1 7 3a7 7 0 1 0 8 10.5z" fill="currentColor"/></svg>'};
  $('bTheme').innerHTML=ic[app.theme]+'<span style="margin-inline-start:6px">'+esc(S().theme[app.theme])+'</span>'};
