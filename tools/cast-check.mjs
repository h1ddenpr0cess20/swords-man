// Builds every character once (coarse), to catch a garment or setting the engine refuses.
import * as GFX from 'madness-engine/gfx';
import { CAST, buildBody } from '../src/cast.js';
import { BLADES, buildBlade } from '../src/blades.js';
for (const c of CAST) {
  const t = performance.now();
  try { const b = buildBody(GFX, c, { detail: 0.5 }); console.log(c.id, 'ok', (performance.now() - t).toFixed(0), 'ms', b.outfit?.join(',')); }
  catch (e) { console.log(c.id, 'FAILED', e.message); }
}
for (const b of BLADES) { try { const w = buildBlade(GFX, b.id, { blade: 'gold', hilt: 'chrome', grip: '#7a1f24' }); console.log(b.id, w.handling.hands, w.strike.base.toFixed(2), w.strike.tip.toFixed(2)); } catch (e) { console.log(b.id, 'FAILED', e.message); } }
