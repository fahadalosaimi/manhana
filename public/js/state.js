// Manhana — Shared app state: one object instead of separate globals, so every module reads and writes the same values.
import { PROFILES } from './model.js';

export const app={lang:'ar',theme:'auto',profile:'t2d',items:[],fitted:null,animate:true,lastSay:'',weight:70,sampleFn:null,aiMode:null,altOverride:null,sugs:[],ram:{ift:[],main:[],suh:[]}};
// The current profile with the user's body weight, as the model takes it.
export const curProfile=()=>({...PROFILES[app.profile],weight:app.weight});
