import test from 'node:test';
import assert from 'node:assert/strict';
import * as GFX from 'madness-engine/gfx';
import { castById, buildBody } from '../src/cast.js';
import { buildBlade } from '../src/blades.js';
import { createFighter, stepFighter } from '../src/fighter.js';
import { resolveStrike } from '../src/combat.js';

const make = (id) => { const c = castById(id); return createFighter(GFX, c, buildBody(GFX, c, { detail: 0.5 }), buildBlade(GFX, c.blade, c.finish)); };

/** Fighter `a` throws `move` at `b`, standing still `distance` away. Returns each hit's window hand, in order. */
function throwAt(a, b, move, distance, dt = 1 / 60) {
  a.reset(); b.reset();
  a.place(0, 0, 0); b.place(0, distance, Math.PI);
  for (let i = 0; i < 30; i++) { a.pose(1 / 60); b.pose(1 / 60); }
  a.attack(move, { foe: b });
  const hands = [];
  for (let i = 0; i < 150 && a.state === 'attack'; i++) {
    stepFighter(a, dt, { mx: 0, mz: 0 }, b);
    if (!a.move) break;
    a.pose(dt); b.pose(dt);
    const before = a.move.hits.slice();
    if (resolveStrike(a, b)) {
      hands.push(a.move ? a.move.windows[a.move.hits.findIndex((h, j) => h && !before[j])].hand : '?');
      b.to('idle'); b.health = b.maxHealth;
    }
  }
  return hands;
}

const kaito = make('kaito'), oshiro = make('oshiro'), rosa = make('rosa');

test('a kick, turned into, lands on someone in front: it does not pass beside them', () => {
  for (const [f, d] of [[kaito, 1.1], [rosa, 1.1], [oshiro, 1.1]]) assert.equal(throwAt(f, oshiro === f ? kaito : oshiro, f.def.kick, d).length, 1, f.def.id);
});

test('bare hands land with the fist that throws: the jab and hook the left, the cross the right', () => {
  assert.deepEqual(throwAt(oshiro, kaito, 'jab', 1.1), ['L']);
  assert.deepEqual(throwAt(oshiro, kaito, 'cross', 1.0), ['R']);
  assert.deepEqual(throwAt(oshiro, kaito, 'hook', 1.0), ['L']);
  assert.equal(throwAt(oshiro, kaito, 'spin-kick', 1.2).length, 1);
});

test('a weapon in each hand lands twice, right then left, from up close to as far as it darts', () => {
  for (const move of ['slash', 'thrust', 'smite']) {
    for (const d of [0.8, 1.1, 1.4]) for (let i = 0; i < 2; i++) assert.deepEqual(throwAt(rosa, kaito, move, d), ['R', 'L'], `${move} at ${d}`);
  }
});


test('the paired slash follows the animated arc at 30, 60 and 120 Hz without adding reach', () => {
  for (const hz of [30, 60, 120]) {
    for (const distance of [0.8, 1.1, 1.4]) {
      assert.deepEqual(throwAt(rosa, kaito, 'slash', distance, 1 / hz), ['R', 'L'], `${hz} Hz at ${distance}`);
    }
    assert.deepEqual(throwAt(rosa, kaito, 'slash', 2.5, 1 / hz), [], `${hz} Hz out of range`);
  }
});
