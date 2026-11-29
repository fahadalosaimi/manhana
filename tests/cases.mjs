// Case matrix for the model golden test. tests/golden/model.json holds the results of running these cases
// against the model as it was in the single-file page (commit c35ce4f), before the split into modules.
// The split must not change any number, so the test compares exactly (no tolerance).
export const MEALS = {
  ogtt: [{ carbs: 75, gi: 100 }],
  dates5: [{ carbs: 35, gi: 43.4 }],
  kabsaPepsi: [{ carbs: 65, gi: 68 }, { carbs: 39, gi: 63 }],
  mixed: [{ carbs: 30, gi: 75 }, { carbs: 12, gi: 35 }, { carbs: 0, gi: 0 }],
};
export const WALKS = { none: [], walk15: [{ t: 15, dur: 15, k: 1 }], walk30: [{ t: 15, dur: 30, k: 1 }] };
export const WEIGHTS = [50, 70, 120];
export const PROFILE_KEYS = ['healthy', 'pre', 't2d'];
export const READINGS = [{ t: 0, g: 146 }, { t: 30, g: 190 }, { t: 60, g: 247 }, { t: 120, g: 241 }, { t: 180, g: 196 }];
export const RAM = { ift: [{ carbs: 21, gi: 43.4 }], main: [{ carbs: 65, gi: 68 }, { carbs: 12, gi: 35 }], suh: [{ carbs: 40, gi: 50 }], tI: 120, tS: 720 };

// runner(sim, profileFor(key, weight), calibrate(p, items, R)) -> results object
export const runAll = (sim, P, calibrate, hash) => {
  const out = {};
  for (const k of PROFILE_KEYS) for (const w of WEIGHTS) {
    const p = P(k, w);
    for (const [mn, items] of Object.entries(MEALS)) for (const [wn, walks] of Object.entries(WALKS)) {
      const s = sim(p, [{ t: 0, items }], walks, 240);
      out[`${k}/${w}/${mn}/${wn}`] = { n: s.length, g120: s[120].g, sha: hash(s) };
    }
    const plan = sim(p, [{ t: RAM.tI, items: [...RAM.ift, ...RAM.main] }, { t: RAM.tS, items: RAM.suh }], [], 1440);
    const alt = sim(p, [{ t: RAM.tI, items: RAM.ift }, { t: RAM.tI + 40, items: RAM.main }, { t: RAM.tS, items: RAM.suh }], [{ t: RAM.tI + 120, dur: 40, k: 0.6 }], 1440);
    out[`${k}/${w}/ramadan/plan`] = { n: plan.length, sha: hash(plan) };
    out[`${k}/${w}/ramadan/split-walk`] = { n: alt.length, sha: hash(alt) };
    const ov = sim(p, [{ t: 0, items: MEALS.dates5 }], [], 240, { SI: p.SI * 0.5, beta: p.beta * 2 });
    out[`${k}/${w}/overrides`] = { n: ov.length, sha: hash(ov) };
    out[`${k}/${w}/calibrate`] = calibrate(p, MEALS.mixed, READINGS);
  }
  return out;
};
