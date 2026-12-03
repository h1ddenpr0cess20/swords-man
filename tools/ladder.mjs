// One fighter against every other, computer against computer, whole matches, each side of the
// screen in turn: how often they win.  node tools/ladder.mjs rosa [matches each] [difficulty]
import * as GFX from 'madness-engine/gfx';
import { CAST, castById, buildBody } from '../src/cast.js';
import { buildBlade, bladeById } from '../src/blades.js';
import { createFighter } from '../src/fighter.js';
import { createBrain } from '../src/ai.js';
import { createMatch, CPU_CUTS } from '../src/match.js';
import { DIFFICULTIES } from '../src/save.js';

const [id = 'rosa', each = 4, level = 'normal'] = process.argv.slice(2);
// TUNE='{"cast":{"health":100},"blade":{"power":1.4}}' tries numbers on the fighter and their blade.
const tune = JSON.parse(process.env.TUNE ?? '{}');
Object.assign(castById(id), tune.cast ?? {});
Object.assign(bladeById(castById(id).blade), tune.blade ?? {});
const make = (cid) => { const c = castById(cid); return createFighter(GFX, c, buildBody(GFX, c, { detail: 0.5 }), buildBlade(GFX, c.blade, c.finish)); };
// Seeded, so a change to the numbers is what moves the result.
let seed = 7;
const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const me = make(id);
let won = 0, played = 0;
const rows = [];
for (const c of CAST) {
  if (c.id === id) continue;
  const foe = make(c.id);
  let w = 0;
  for (let n = 0; n < Number(each); n++) {
    const side = n % 2, fs = side ? [foe, me] : [me, foe], ids = side ? [c.id, id] : [id, c.id];
    const m = createMatch(fs, { rounds: 2, time: 60, cuts: ids.map((x) => CPU_CUTS[x]), cpu: [true, true], emit: () => {} });
    const b = fs.map((f) => createBrain(f, DIFFICULTIES[level], random));
    m.start();
    let t = 0;
    while (m.phase !== 'done' && t < 600) { t += 1 / 60; m.update(1 / 60, [b[0](1 / 60, fs[1]), b[1](1 / 60, fs[0])]); }
    if (m.winner === side) w++;
  }
  rows.push(`${c.id.padEnd(9)} ${w}/${each}`);
  won += w; played += Number(each);
}
console.log(rows.join('\n'));
console.log(`${id}: ${won}/${played} (${Math.round((100 * won) / played)}%)`);
