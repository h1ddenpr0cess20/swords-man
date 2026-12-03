import test from 'node:test';
import assert from 'node:assert/strict';
import * as GFX from 'madness-engine/gfx';
import { castById, buildBody } from '../src/cast.js';
import { buildBlade } from '../src/blades.js';
import { createFighter } from '../src/fighter.js';
import { createBrain } from '../src/ai.js';
import { createMatch, CPU_CUTS } from '../src/match.js';
import { DIFFICULTIES } from '../src/save.js';

const make = (id) => {
  const c = castById(id);
  return createFighter(GFX, c, buildBody(GFX, c, { detail: 0.5 }), buildBlade(GFX, c.blade, c.finish));
};

test('two computer fighters fight a whole match through to a winner', () => {
  const A = make('kaito'), B = make('specter');
  const seen = new Set();
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const m = createMatch([A, B], { rounds: 2, time: 60, cuts: [CPU_CUTS.kaito, CPU_CUTS.specter], cpu: [true, true], emit: (name) => seen.add(name), random });
  const ba = createBrain(A, DIFFICULTIES.normal), bb = createBrain(B, DIFFICULTIES.normal);
  m.start();
  let t = 0;
  while (m.phase !== 'done' && t < 600) { t += 1 / 60; m.update(1 / 60, [ba(1 / 60, B), bb(1 / 60, A)]); }
  assert.equal(m.phase, 'done', `the match ends (at ${t.toFixed(0)} s)`);
  assert.ok(m.winner === 0 || m.winner === 1);
  assert.equal(m.wins[m.winner], 2);
  assert.ok(m.wins[1 - m.winner] < 2);
  assert.ok(m.results.length >= 2 && m.results.length <= 3);
  for (const name of ['intro', 'over']) assert.ok(seen.has(name), name);
});
