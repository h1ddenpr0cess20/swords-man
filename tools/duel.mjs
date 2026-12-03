// Two computer fighters through whole matches, with what each of them did: swings, what landed,
// what was blocked or parried, the damage.  node tools/duel.mjs rosa valka [matches] [difficulty]
import * as GFX from 'madness-engine/gfx';
import { castById, buildBody } from '../src/cast.js';
import { buildBlade } from '../src/blades.js';
import { createFighter } from '../src/fighter.js';
import { createBrain } from '../src/ai.js';
import { createMatch, CPU_CUTS } from '../src/match.js';
import { DIFFICULTIES } from '../src/save.js';

const [ida = 'rosa', idb = 'valka', matches = 4, level = 'normal'] = process.argv.slice(2);
const make = (id) => { const c = castById(id); return createFighter(GFX, c, buildBody(GFX, c, { detail: 0.5 }), buildBlade(GFX, c.blade, c.finish)); };
let seed = 7;
const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const A = make(ida), B = make(idb), fs = [A, B];
const stat = fs.map(() => ({ wins: 0, swings: 0, hit: 0, damage: 0, blocked: 0, parried: 0, broke: 0, down: 0 }));
for (let n = 0; n < Number(matches); n++) {
  const emit = (name, d) => {
    const s = d?.a ? stat[fs.indexOf(d.a)] : null;
    if (!s) return;
    if (name === 'hit' || name === 'down' || name === 'ko') { s.hit++; s.damage += d.damage; if (name !== 'hit') s.down++; }
    if (name === 'block') s.blocked++;
    if (name === 'parry') s.parried++;
    if (name === 'break') s.broke++;
  };
  const m = createMatch(fs, { rounds: 2, time: 60, cuts: [CPU_CUTS[ida], CPU_CUTS[idb]], cpu: [true, true], emit });
  const b = fs.map((f) => createBrain(f, DIFFICULTIES[level], random));
  m.start();
  let t = 0;
  const moving = fs.map(() => null);
  while (m.phase !== 'done' && t < 600) {
    t += 1 / 60;
    m.update(1 / 60, [b[0](1 / 60, B), b[1](1 / 60, A)]);
    fs.forEach((f, i) => { if (f.move && f.move !== moving[i]) stat[i].swings++; moving[i] = f.move; });
  }
  stat[m.winner].wins++;
}
fs.forEach((f, i) => { const s = stat[i]; console.log(`${f.def.id.padEnd(8)} ${JSON.stringify({ ...s, damage: Math.round(s.damage), perHit: +(s.damage / (s.hit || 1)).toFixed(1), landRate: +(s.hit / (s.swings || 1)).toFixed(2) })}`); });
