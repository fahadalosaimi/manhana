// Model tests: golden values from the pre-split page, clinical ranges of the profiles, calibration.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { PROFILES, sim, peakIn, minsAbove, calibrate } from '../public/js/model.js';
import { runAll, MEALS, READINGS, PROFILE_KEYS } from './cases.mjs';

const golden = JSON.parse(fs.readFileSync(new URL('./golden/model.json', import.meta.url), 'utf8'));
const hash = s => crypto.createHash('sha256').update(JSON.stringify(s.map(d => [d.t, d.g]))).digest('hex').slice(0, 16);
const P = (k, w) => ({ ...PROFILES[k], weight: w });

test('every case matches the pre-split model exactly', () => {
  const now = runAll(sim, P, calibrate, hash);
  assert.deepEqual(Object.keys(now).sort(), Object.keys(golden).sort());
  for (const k of Object.keys(golden)) assert.deepEqual(now[k], golden[k], k);
});

test('2 h after 75 g glucose falls in each profile\'s clinical range', () => {
  const g120 = k => sim(P(k, 70), [{ t: 0, items: MEALS.ogtt }], [], 240)[120].g;
  assert.ok(g120('healthy') < 140);
  assert.ok(g120('pre') >= 140 && g120('pre') < 200);
  assert.ok(g120('t2d') >= 200);
  assert.deepEqual(PROFILE_KEYS.map(k => Math.round(g120(k))), [101, 161, 287]);
});

test('weight defaults to 70 kg', () => {
  const a = sim(PROFILES.t2d, [{ t: 0, items: MEALS.dates5 }], [], 240);
  const b = sim(P('t2d', 70), [{ t: 0, items: MEALS.dates5 }], [], 240);
  assert.deepEqual(a, b);
});

test('walking lowers the peak', () => {
  const p = P('t2d', 70), items = MEALS.kabsaPepsi;
  const still = peakIn(sim(p, [{ t: 0, items }], [], 240), 0, 240).g;
  const walk = peakIn(sim(p, [{ t: 0, items }], [{ t: 15, dur: 30, k: 1 }], 240), 0, 240).g;
  assert.ok(walk < still);
});

test('calibration never ends worse than the starting curve', () => {
  for (const k of PROFILE_KEYS) for (const items of Object.values(MEALS)) {
    const c = calibrate(P(k, 70), items, READINGS);
    assert.ok(c.e <= c.base, `${k}: ${c.e} > ${c.base}`);
  }
});

test('calibration keeps the profile when the readings already match it', () => {
  const p = P('pre', 70), s = sim(p, [{ t: 0, items: MEALS.mixed }], [], 240);
  const R = [0, 30, 60, 120, 180].map(t => ({ t, g: s[t].g }));
  const c = calibrate(p, MEALS.mixed, R);
  assert.equal(c.e, 0);
  assert.deepEqual([c.m1, c.m2, c.Gb], [1, 1, p.Gb]);
});

test('minutes above 180 counts one-minute samples', () => {
  assert.equal(minsAbove([{ g: 181 }, { g: 180 }, { g: 200 }]), 2);
});
