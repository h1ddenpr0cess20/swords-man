import test from 'node:test';
import assert from 'node:assert/strict';
import * as GFX from 'madness-engine/gfx';
import { CAST, buildBody } from '../src/cast.js';
import { BLADES, FINISHES, GRIPS, buildBlade } from '../src/blades.js';
import { CUTS } from '../src/moves.js';
import { CPU_CUTS } from '../src/match.js';

const ids = (list) => list.map((x) => x.id);

test('every id is unique', () => {
  for (const list of [CAST, BLADES, FINISHES, GRIPS, CUTS]) assert.equal(new Set(ids(list)).size, list.length);
});

test('one plain sword is free, and the blades get dearer', () => {
  assert.equal(BLADES[0].id, 'plain');
  assert.equal(BLADES[0].cost, 0);
  for (let i = 1; i < BLADES.length; i++) assert.ok(BLADES[i].cost > BLADES[i - 1].cost, BLADES[i].id);
});

test('every blade comes in finishes that exist, and a grip color', () => {
  for (const b of BLADES) {
    assert.ok(ids(FINISHES).includes(b.defaults.blade) && ids(FINISHES).includes(b.defaults.hilt), b.id);
    if (b.defaults.grip) assert.match(b.defaults.grip, /^#[0-9a-f]{6}$/i, b.id);
  }
});

test('every fighter carries a real blade in real finishes, and has a Final Cut for the computer', () => {
  for (const c of CAST) {
    assert.ok(ids(BLADES).includes(c.blade), `${c.id}: ${c.blade}`);
    assert.ok(ids(FINISHES).includes(c.finish.blade) && ids(FINISHES).includes(c.finish.hilt), c.id);
    assert.ok(ids(CUTS).includes(CPU_CUTS[c.id]), `${c.id}: ${CPU_CUTS[c.id]}`);
  }
  assert.deepEqual(Object.keys(CPU_CUTS).sort(), ids(CAST).sort(), 'no Final Cut for a fighter who is not there');
});

test('every fighter and every blade builds', () => {
  for (const c of CAST) assert.ok(buildBody(GFX, c, { detail: 0.5 }), c.id);
  for (const b of BLADES) assert.ok(buildBlade(GFX, b.id, b.defaults), b.id);
});
