// Manhana — AI: Claude `sample` inside a Claude artifact, /api/ai on the public site. Results are validated and clamped.
import { app } from './state.js';
import { S, tr } from './i18n.js';
import { localParse, REF } from './foods.js';

const jsonOf=t=>{const m=String(t||'').match(/\{[\s\S]*\}/);return m?JSON.parse(m[0]):null};
const aiAsk=async prompt=>{
  if(app.sampleFn){if(typeof app.sampleFn.json==='function')return await app.sampleFn.json(prompt,{modelTier:'quick'});const r=await app.sampleFn(prompt,{modelTier:'quick'});return jsonOf(r.text)}
  throw{code:'none'}};
// inside Claude: the page builds the prompt; on the public site: the server builds it from a named task
const aiRun=async(task,payload,prompt)=>{
  if(app.sampleFn)return aiAsk(prompt());
  if(app.aiMode==='server'){const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({task,lang:app.lang,ref:REF(),...payload})});if(!r.ok)throw{code:r.status===429?'rate_limited':'server'};const j=await r.json();return j&&j.data}
  throw{code:'none'}};
export const aiOn=()=>!!(app.sampleFn||app.aiMode==='server');
const askClaude=async text=>{
  const prompt=`You are a dietitian. Parse this meal description (it may be in Saudi Arabic dialect or English) into foods and drinks with amount, available carbohydrate in grams, and glycemic index.
Use this reference first. Date GI values come from published studies: country "sa" means source="study", country "ae" or "ae2" means source="studyAE"; a date variety not in the list uses GI 55.2 with source="avg"; other reference values are table estimates (source="table"). Anything not in the reference: estimate it and use source="estimate".
${REF()}
Meal: """${text.slice(0,600)}"""
Write "name" and "qty" in ${app.lang==='ar'?'Arabic (short, Saudi wording)':'English'}.
Return JSON only: {"items":[{"name":"...","qty":"...","carbs":number,"gi":number,"source":"study|studyAE|avg|table|estimate"}]}`;
  const v=await aiRun('parse',{text:text.slice(0,600)},()=>prompt);
  const arr=v&&Array.isArray(v.items)?v.items:[];
  return arr.map(i=>({name:String(i.name||'').slice(0,40),qty:String(i.qty||'').slice(0,30),carbs:Math.max(0,Math.min(300,+i.carbs||0)),gi:Math.max(0,Math.min(110,+i.gi||0)),source:['study','studyAE','avg','table','estimate'].includes(i.source)?i.source:'estimate'}))};
// by: 'ai' or 'local'; why (local only): 'rate' when the AI was rate limited, otherwise the AI was off, failed or found nothing.
export const parse=async(text,statusEl)=>{let why='';if(aiOn()){try{const r=await askClaude(text);if(r.length)return{items:r,by:'ai'}}catch(e){if(e&&e.code==='not_granted')app.sampleFn=null;if(e&&e.code==='rate_limited')why='rate';if(statusEl)statusEl.textContent=tr(why==='rate'?'stRate':'stLocal')}}return{items:localParse(text),by:'local',why}};
export const parseStatus=r=>r.by==='ai'?S().stDone:r.why==='rate'?S().stRate:S().stLocal;
export const aiSugs=async()=>{const prompt=`You are a Saudi dietitian. A person ate this meal: ${JSON.stringify(app.items.map(i=>({name:i.name,qty:i.qty,carbs:Math.round(i.carbs),gi:i.gi})))}. Health profile: ${app.profile}.
Suggest 5 realistic, culturally Saudi changes that would lower the blood sugar rise: mix food swaps, smaller portions, a walk after eating, and one combination. No medicines, no supplements, no extreme diets, keep it a normal satisfying meal.
Reference values to use when relevant: ${REF()}
For each suggestion return the FULL modified meal (every item, changed or not) with carbs in grams and glycemic index, and walk_min of 0, 15 or 30 (minutes of walking starting 15 minutes after eating).
Write "title" (max 6 words) and "why" (one short sentence) in ${app.lang==='ar'?'simple Saudi Arabic dialect':'plain English'}; "kind" is swap|portion|walk|combo.
Return JSON only: {"suggestions":[{"title":"...","why":"...","kind":"swap","walk_min":0,"items":[{"name":"...","qty":"...","carbs":number,"gi":number,"source":"study|studyAE|avg|table|estimate"}]}]}`;
  const v=await aiRun('suggest',{profile:app.profile,items:app.items.slice(0,12).map(i=>({name:i.name,qty:i.qty,carbs:Math.round(i.carbs),gi:i.gi,source:i.source}))},()=>prompt);const arr=v&&Array.isArray(v.suggestions)?v.suggestions:[];
  return arr.slice(0,6).map(x=>({title:String(x.title||'').slice(0,60),why:String(x.why||'').slice(0,160),kind:['swap','portion','walk','combo'].includes(x.kind)?x.kind:'swap',walk:[0,15,30].includes(+x.walk_min)?+x.walk_min:0,
    items:(Array.isArray(x.items)?x.items:[]).slice(0,12).map(i=>({name:String(i.name||'').slice(0,40),qty:String(i.qty||'').slice(0,30),carbs:Math.max(0,Math.min(300,+i.carbs||0)),gi:Math.max(0,Math.min(110,+i.gi||0)),source:['study','studyAE','avg','table','estimate'].includes(i.source)?i.source:'estimate'}))})).filter(x=>x.title&&x.items.length)};
