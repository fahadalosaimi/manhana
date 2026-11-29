// Arabic and English must have the same strings (same keys, same shapes), per CLAUDE.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { L } from '../public/js/i18n.js';

const shape = (v, path, out) => {
  if (Array.isArray(v)) out.push(`${path}: array(${v.length})`);
  else if (v && typeof v === 'object') for (const k of Object.keys(v).sort()) shape(v[k], `${path}.${k}`, out);
  else out.push(`${path}: ${typeof v}`);
  return out;
};

test('ar and en have the same keys and value types', () => {
  assert.deepEqual(shape(L.en, '', []), shape(L.ar, '', []));
});

test('directions are set', () => {
  assert.equal(L.ar.dir, 'rtl');
  assert.equal(L.en.dir, 'ltr');
});
