/**
 * The armory: every sword in the engine's weapons library, as something to fight with, earn and
 * dress up. You start with the plain sword; better blades are bought with steel won in fights, and
 * finishes (the engine's twelve metals, for the blade and the hilt) and grip leathers are unlocked
 * the same way and worn on any blade.
 */
import * as W from 'madness-engine/weapons';

/**
 * The blades, cheapest first. `power` scales damage, `speed` how fast its swings come round, `guard`
 * how well it blocks (it takes less of the guard meter), `edge` how fast it fills the Edge meter.
 * `defaults` is the finish it comes in. Two-handed blades are swung with both hands.
 */
export const BLADES = Object.freeze([
  { id: 'plain', name: 'Plain Sword', make: W.createRegularSword, cost: 0, power: 1, speed: 1, guard: 1, edge: 1, defaults: { blade: 'steel', hilt: 'iron', grip: '#633b2c' }, blurb: 'Steel, leather and a ball for a pommel. It cuts.' },
  { id: 'plain-great', name: 'Plain Greatsword', make: W.createRegularGreatsword, cost: 350, power: 1.32, speed: 0.84, guard: 1.2, edge: 0.95, defaults: { blade: 'steel', hilt: 'iron', grip: '#633b2c' }, blurb: 'Half again as long, twice the grip. Slow, and it hurts.' },
  { id: 'granite', name: 'Granite Sword', make: W.createGraniteSword, cost: 500, power: 1.1, speed: 1, guard: 1.35, edge: 1, defaults: { blade: 'steel', hilt: 'pewter', grip: '#101010' }, blurb: 'A guard of chipped rock. Blocks like a wall.' },
  { id: 'madness', name: 'Madness Sword', make: W.createMadnessSword, cost: 700, power: 1.14, speed: 1.06, guard: 1, edge: 1.1, defaults: { blade: 'rose gold', hilt: 'rose gold', grip: '#ffffff' }, blurb: 'A glass marble with a spark in it for a pommel.' },
  { id: 'madness-great', name: 'Madness Greatsword', make: W.createMadnessGreatsword, cost: 1000, power: 1.48, speed: 0.86, guard: 1.2, edge: 1.05, defaults: { blade: 'rose gold', hilt: 'rose gold', grip: '#ffffff' }, blurb: 'The marble, on the end of a lot more blade.' },
  { id: 'marcs', name: "Marc's Sword", make: W.createMarcsSword, cost: 1250, power: 1.2, speed: 1.08, guard: 1.05, edge: 1.1, defaults: { blade: 'gold', hilt: 'gold', grip: '#141414' }, blurb: 'A metal egg for a pommel and horns on the guard.' },
  { id: 'banana', name: 'Banana Broadsword', make: W.createBananaBroadsword, cost: 1500, power: 1.18, speed: 1.14, guard: 0.95, edge: 1.3, defaults: { blade: 'platinum', hilt: 'brass' }, blurb: 'Half peeled, hooked at the point. Quick, and nobody takes it well.' },
  { id: 'krystal', name: 'Krystal Sword', make: W.createKrystalSword, cost: 1900, power: 1.25, speed: 1.1, guard: 1.1, edge: 1.2, defaults: { blade: 'platinum', hilt: 'platinum', grip: '#25364a' }, blurb: 'Lightning quillons, a crystal orb, and a mist that hangs on the blade.' },
  { id: 'marcs-great', name: "Marc's Greatsword", make: W.createMarcsGreatsword, cost: 2400, power: 1.6, speed: 0.87, guard: 1.25, edge: 1.1, defaults: { blade: 'gold', hilt: 'gold', grip: '#141414' }, blurb: 'Gold, horned, and as long as you are tall.' },
  { id: 'egg', name: 'Magic Egg Sword', make: W.createMagicEggSword, cost: 3000, power: 1.3, speed: 1.14, guard: 1.1, edge: 1.5, defaults: { blade: 'silver', hilt: 'gold', grip: '#c0c0c0' }, blurb: 'A glass egg full of light. The Edge comes quick to it.' },
  { id: 'egg-great', name: 'Magic Egg Greatsword', make: W.createMagicEggGreatsword, cost: 3800, power: 1.72, speed: 0.9, guard: 1.3, edge: 1.4, defaults: { blade: 'silver', hilt: 'gold', grip: '#c0c0c0' }, blurb: 'The last word in the armory.' },
]);

/** The finishes: the engine's metals, for the blade and the hilt alike. */
export const FINISHES = Object.freeze([
  { id: 'steel', name: 'Steel', cost: 0 },
  { id: 'iron', name: 'Iron', cost: 0 },
  { id: 'pewter', name: 'Pewter', cost: 120 },
  { id: 'bronze', name: 'Bronze', cost: 160 },
  { id: 'copper', name: 'Copper', cost: 200 },
  { id: 'brass', name: 'Brass', cost: 220 },
  { id: 'silver', name: 'Silver', cost: 300 },
  { id: 'titanium', name: 'Titanium', cost: 380 },
  { id: 'chrome', name: 'Chrome', cost: 500 },
  { id: 'gold', name: 'Gold', cost: 650 },
  { id: 'rose gold', name: 'Rose Gold', cost: 800 },
  { id: 'platinum', name: 'Platinum', cost: 950 },
]);

/** Grip leathers. */
export const GRIPS = Object.freeze([
  { id: '#633b2c', name: 'Saddle', cost: 0 },
  { id: '#141414', name: 'Black', cost: 0 },
  { id: '#ffffff', name: 'White', cost: 80 },
  { id: '#7a1f24', name: 'Oxblood', cost: 120 },
  { id: '#25364a', name: 'Midnight', cost: 120 },
  { id: '#2f5a34', name: 'Forest', cost: 120 },
  { id: '#c0c0c0', name: 'Silver', cost: 200 },
  { id: '#d8a02a', name: 'Mustard', cost: 200 },
]);

export const bladeById = (id) => BLADES.find((b) => b.id === id) ?? BLADES[0];

/** What a blade is made for: two hands or one (from the weapon itself). */
export const isTwoHanded = (weapon) => weapon?.handling?.hands === 'two-handed';

/**
 * Builds blade `id` in a finish `{ blade, hilt, grip }` (any part left out is the blade's own).
 * Returns the engine weapon, with `stats` (the BLADES entry) and `strike` (where along it the
 * cutting edge runs, from just above the guard to the point, in its own y).
 */
export function buildBlade(GFX, id, finish = {}) {
  const def = bladeById(id);
  const f = { ...def.defaults, ...finish };
  const options = { bladeMetal: f.blade, hiltMetal: f.hilt };
  if (f.grip && def.defaults.grip) options.gripColor = f.grip;
  const weapon = def.make(GFX, options);
  // Where its blade is: from above the guard to the point.
  const box = new GFX.Box3().setFromObject(weapon.group);
  weapon.stats = def;
  weapon.strike = { base: weapon.gripBounds.top + 0.05, tip: box.max.y - 0.01 };
  return weapon;
}

/**
 * Frees the vertex buffers of `object` (a fighter's own meshes: skinned on the CPU, so never shared).
 * Textures and materials are left alone: the engine shares and caches many of them.
 */
export function disposeGeometry(object) {
  object?.traverse?.((o) => o.geometry?.dispose?.());
}
