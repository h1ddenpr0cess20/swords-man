// Poses every human fighter as the game builds it (real build, outfit and weapon) through each of its own moves, frame after
// frame, and reports how far either arm is inside the body (anything over 3 mm) and how far apart the hands are.
//   node tools/realdepth.mjs [fighter ids...]     env: SEED (the fighters' idle clocks), FROM and STEP (the move's t, default 0.04 and 0.04)
let seed = Number(process.env.SEED ?? 1) % 2147483647 || 1;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
import * as GFX from 'madness-engine/gfx';
import { CAST, buildBody } from '../src/cast.js';
import { buildBlade } from '../src/blades.js';
import { createFighter } from '../src/fighter.js';
import { MOVES as GAME_MOVES } from '../src/moves.js';
const only = process.argv.slice(2);
for (const c of CAST) {
  if (only.length && !only.includes(c.id)) continue;
  if (c.kind !== 'human') continue;
  const body = buildBody(GFX, c, { detail: 0.5 });
  const f = createFighter(GFX, c, body, buildBlade(GFX, c.blade, c.finish));
  f.reset(); f.place(0, 0, 0);
  const worst = [], gaps = {};
  const sk = body.skeleton, pv = (n) => sk.pivots[sk.index.get(n)];
  const check = (what) => { f.pose(1); const a = body.point('handR', pv('handR')), b = body.point('handL', pv('handL')); const g = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); const mv = what.split('@')[0]; (gaps[mv] ??= []).push(g); const d = body.armDepth(); const m = Math.max(d.L, d.R); if (m > 0.003) worst.push(`${what} ${(m * 1000).toFixed(0)}mm(${d.L > d.R ? 'L' : 'R'})`); };
  f.state = 'idle'; f.move = null; check('idle');
  const own = [...new Set([...(c.chain ?? []), c.heavy, c.kick, ...(c.art ?? [])].filter(Boolean))];
  for (const name of own) {
    for (let t = Number(process.env.FROM ?? 0.04); t < 1; t += Number(process.env.STEP ?? 0.04)) { f.state = 'attack'; f.attack(name); if (!f.move) break; f.move.t = t; f.yaw = 0; check(`${name}@${t.toFixed(2)}`); }
  }
  const by = {}; for (const w of worst) { const [k, v] = w.split(' '); const mv = k.split('@')[0]; const tt = k.split('@')[1]; if (parseInt(v) > (by[mv]?.[0] ?? 0)) by[mv] = [parseInt(v), tt]; }
  const spread = Object.entries(gaps).filter(([k, v]) => k !== 'idle').map(([k, v]) => `${k} hands ${(Math.min(...v) * 100).toFixed(0)}-${(Math.max(...v) * 100).toFixed(0)}cm`).join(', ');
  console.log(c.id.padEnd(9), Object.keys(by).length ? Object.entries(by).map(([k, v]) => `${k} ${v[0]}mm@${v[1]}`).join(' | ') : 'clear (< 3 mm everywhere)', '||', spread);
}
