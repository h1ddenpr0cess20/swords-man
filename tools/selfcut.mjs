// How far each fighter's own blade goes into their own body (trunk, head, legs; not the arms that hold it),
// over every state the game poses them in. Prints the worst per fighter and state, in cm.
// Usage: node tools/selfcut.mjs [ids,comma,separated] [state-prefixes] (a false hit can come from clothing
// that moves with the arms; check anything it flags in a render).
import * as GFX from 'madness-engine/gfx';
import { CAST, castById, buildBody } from '../src/cast.js';
import { buildBlade } from '../src/blades.js';
import { createFighter } from '../src/fighter.js';
import { MOVES, CUTS } from '../src/moves.js';

const ids = process.argv[2] ? process.argv[2].split(',') : CAST.map((c) => c.id);
const only = process.argv[3] ? process.argv[3].split(',') : null;
const ARM = /^(clavicle|arm|fore|hand|thumb|index|middle|ring|pinky|finger)/;

function states(def) {
  const out = [];
  const st = def.stance;
  for (let i = 0; i <= 12; i++) out.push(['idle', { clip: 'stance', time: i * 0.25, stance: st }]);
  for (const [fw, sd] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 0; i <= 8; i++) out.push([`walk${fw}${sd}`, { clip: 'stance', time: i * 0.1, stance: st, shuffle: { forward: fw, side: sd, phase: i / 8, amount: 1 } }]);
  for (const [fw, sd] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 0; i <= 10; i++) out.push([`dodge${fw}${sd}`, { clip: 'stance', time: 0, stance: st, dodge: { u: i / 10, forward: fw, side: sd } }]);
  for (const m of Object.values(MOVES)) for (let i = 0; i <= 40; i++) out.push([m.attack, { clip: 'attack', t: i / 40, time: 0, attack: m.attack, stance: st }]);
  for (let i = 0; i <= 6; i++) out.push(['block', { clip: 'attack', t: 0.26 + i * 0.01, time: 0, attack: 'parry', stance: st }]);
  for (let i = 0; i <= 20; i++) out.push(['hit', { clip: 'hit', t: i / 20, time: 0 }]);
  for (let i = 0; i <= 20; i++) out.push(['ko', { clip: 'ko', t: i / 20, time: 0 }]);
  for (let i = 0; i <= 20; i++) out.push(['win', { clip: 'win', t: i / 20, time: 0 }]);
  for (let i = 0; i <= 20; i++) out.push(['intro', { clip: 'bow', t: i / 20, time: 0, bow: 'salute' }]);
  for (let i = 0; i <= 12; i++) out.push(['taunt', { clip: 'yell', t: i * 0.15, time: i * 0.15, speaking: true, yell: true }]);
  for (const c of CUTS) for (const s of c.steps) for (let i = 0; i <= 30; i++) out.push([`cut:${c.id}:${s.attack ?? s.bow}`, s.bow ? { clip: 'bow', t: i / 30, time: 0, bow: s.bow } : { clip: 'attack', t: i / 30, time: 0, attack: s.attack, stance: s.stance ?? st }]);
  return out;
}

function measureFighter(def) {
  const body = buildBody(GFX, def, { detail: 0.7 });
  const weapon = buildBlade(GFX, def.blade, def.finish);
  const f = createFighter(GFX, def, body, weapon);
  const sk = body.skeleton, names = sk.names;
  const parentOf = (n) => sk.bone(n).parent ?? null;
  // (Not the sword itself: the hand holds it inside the body's group.)
  const own = new Set(); weapon.group.traverse((o) => own.add(o));
  const meshes = []; body.group.traverse((o) => { if (o.isMesh && !own.has(o) && !/hair|beard|brows|edges/.test(o.name)) meshes.push(o); });
  const worst = new Map();
  for (const [label, state] of states(def)) {
    if (only && !only.some((o) => label.startsWith(o))) continue;
    body.setStyle({ stance: def.stance, attack: state.attack ?? 'slash' });
    body.pose(state);
    f.root.updateMatrixWorld(true);
    // Joints (world): bone segments, to tell an arm vertex from the rest (worked out on the first pose, kept).
    const P = names.map((n, i) => new GFX.Vector3(...body.point(n, sk.pivots[i])).applyMatrix4(body.group.matrixWorld));
    const segs = [];
    names.forEach((n, i) => { const par = sk.parents[i]; if (par >= 0) segs.push({ a: P[par], b: P[i], arm: ARM.test(names[par]), name: names[par] }); });
    const segD = (p, s) => { const ab = s.b.clone().sub(s.a), t = Math.max(0, Math.min(1, p.clone().sub(s.a).dot(ab) / (ab.lengthSq() || 1))); return p.distanceTo(s.a.clone().addScaledVector(ab, t)); };
    const pts = [], part = [];
    for (const m of meshes) {
      const pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal, M = m.matrixWorld, N = new GFX.Matrix3().getNormalMatrix(M);
      if (!m.userData.selfcut) {
        m.userData.selfcut = [];
        for (let v = 0; v < pos.count; v++) {
          const p = new GFX.Vector3(pos.getX(v), pos.getY(v), pos.getZ(v)).applyMatrix4(M);
          let best = Infinity, seg = null;
          for (const s of segs) { const d = segD(p, s); if (d < best) { best = d; seg = s; } }
          // (An inner face, a lining turned toward the bone, is not the outside of him.)
          const ab = seg.b.clone().sub(seg.a), t = Math.max(0, Math.min(1, p.clone().sub(seg.a).dot(ab) / (ab.lengthSq() || 1)));
          const out = p.clone().sub(seg.a.clone().addScaledVector(ab, t));
          const n = new GFX.Vector3(nor.getX(v), nor.getY(v), nor.getZ(v)).applyMatrix3(N);
          m.userData.selfcut.push(seg.arm || n.dot(out) < 0 ? null : seg.name);
        }
      }
      for (let v = 0; v < pos.count; v++) {
        const name = m.userData.selfcut[v];
        if (!name) continue;
        pts.push(new GFX.Vector3(pos.getX(v), pos.getY(v), pos.getZ(v)).applyMatrix4(M), new GFX.Vector3(nor.getX(v), nor.getY(v), nor.getZ(v)).applyMatrix3(N).normalize());
        part.push(name + '/' + m.name);
      }
    }
    // Points down the blade, from just above the guard to the tip.
    const W = weapon.group.matrixWorld;
    let deep = 0, at = null, where = null;
    for (let y = weapon.strike.base; y <= weapon.strike.tip; y += 0.01) {
      const q = new GFX.Vector3(0, y, 0).applyMatrix4(W);
      // The 8 nearest points of him; inside only if most of them say so (one stray face is not enough).
      const near = [];
      for (let k = 0; k < pts.length; k += 2) {
        const d = q.distanceToSquared(pts[k]);
        if (d > 0.1 * 0.1) continue;
        if (near.length < 8) { near.push([d, k]); near.sort((a, b) => a[0] - b[0]); } else if (d < near[7][0]) { near[7] = [d, k]; near.sort((a, b) => a[0] - b[0]); }
      }
      if (near.length < 4) continue;
      const ins = near.map(([, k]) => -q.clone().sub(pts[k]).dot(pts[k + 1]));
      if (ins.filter((v) => v > 0).length < near.length * 0.75) continue;
      const bi = near[0][1], bd = near[0][0];
      const inside = -q.clone().sub(pts[bi]).dot(pts[bi + 1]);
      if (inside > deep) { deep = inside; at = y; where = part[bi / 2]; }
    }
    const k = label;
    const w = worst.get(k) ?? { deep: 0, n: 0 };
    if (deep > w.deep) { w.deep = deep; w.at = at; w.t = state.t ?? state.time; w.where = where; }
    worst.set(k, w);
  }
  return worst;
}

for (const id of ids) {
  const def = castById(id);
  const t0 = performance.now();
  const worst = measureFighter(def);
  const bad = [...worst].filter(([, w]) => w.deep > 0.01).sort((a, b) => b[1].deep - a[1].deep);
  console.log(`${id} (${def.stance}, ${def.blade}) ${((performance.now() - t0) / 1000).toFixed(0)}s:`, bad.length ? bad.map(([k, w]) => `${k} ${(w.deep * 100).toFixed(1)}cm ${w.where} t${w.t?.toFixed(2)} y${w.at?.toFixed(2)}`).join(' | ') : 'clear');
}
