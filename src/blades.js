/**
 * The armory: every sword in the engine's weapons library, as something to fight with, earn and
 * dress up. You start with the plain sword; better blades are bought with steel won in fights, and
 * finishes (the engine's twelve metals, for the blade and the hilt) and grip leathers are unlocked
 * the same way and worn on any blade.
 */
import * as W from 'madness-engine/weapons';
import { createPutter } from 'madness-engine/props/putter.js';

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
  { id: 'katana', name: 'Katana', make: W.createKatana, cost: 1650, power: 1.24, speed: 1.1, guard: 0.9, edge: 1.3, defaults: { blade: 'steel', hilt: 'brass', grip: '#141414' }, blurb: 'Folded steel, a temper line like a wave, and a grip wrapped in cord. It is quick and it is thin, and a guard will not forgive it.' },
  { id: 'krystal', name: 'Krystal Sword', make: W.createKrystalSword, cost: 1900, power: 1.25, speed: 1.1, guard: 1.1, edge: 1.2, defaults: { blade: 'platinum', hilt: 'platinum', grip: '#25364a' }, blurb: 'Lightning quillons, a crystal orb, and a mist that hangs on the blade.' },
  { id: 'marcs-great', name: "Marc's Greatsword", make: W.createMarcsGreatsword, cost: 2400, power: 1.6, speed: 0.87, guard: 1.25, edge: 1.1, defaults: { blade: 'gold', hilt: 'gold', grip: '#141414' }, blurb: 'Gold, horned, and as long as you are tall.' },
  { id: 'egg', name: 'Magic Egg Sword', make: W.createMagicEggSword, cost: 3000, power: 1.3, speed: 1.14, guard: 1.1, edge: 1.5, defaults: { blade: 'silver', hilt: 'gold', grip: '#c0c0c0' }, blurb: 'A glass egg full of light. The Edge comes quick to it.' },
  { id: 'egg-great', name: 'Magic Egg Greatsword', make: W.createMagicEggGreatsword, cost: 3800, power: 1.72, speed: 0.9, guard: 1.3, edge: 1.4, defaults: { blade: 'silver', hilt: 'gold', grip: '#c0c0c0' }, blurb: 'The last word in the armory.' },
]);

/**
 * Signature weapons: a fighter's own, not for sale in the armory (yet), and theirs whoever plays them.
 * As the blades, and `reach` (how far its moves land, against a sword's), `pair` (one in each hand:
 * the swings come as a one-two, right then left) and `head` (it strikes with what is on the end of it,
 * not along its length: how far down from the top it hits with); `fists`, nothing at all: the bare
 * hands, which strike with the forearms (fighter.js).
 */
export const SIGNATURE = Object.freeze([
  { id: 'twin-knives', name: 'Twin Knives', make: W.createDagger, signature: true, pair: true, reach: 0.7, power: 1.35, speed: 1.22, guard: 0.8, edge: 1.4, defaults: { blade: 'steel', hilt: 'steel', grip: '#141414' }, blurb: 'One for each hand. By the time you see the first, the second is in.' },
  { id: 'fists', name: 'Bare Hands', fists: true, signature: true, power: 1, speed: 1.12, guard: 0.85, edge: 1.35, defaults: { blade: 'steel', hilt: 'steel' }, blurb: 'Forty years of breaking boards, bricks and the people who carry swords into his dojo.' },
  { id: 'bat', name: 'Baseball Bat', make: (GFX, o) => W.createBaseballBat(GFX, { species: o.species, finish: o.woodFinish, stain: o.stain, gripColor: o.gripColor, threadColor: o.threadColor, wear: o.wear }), signature: true, head: 0.3, reach: 1, power: 1.3, speed: 0.96, guard: 1.1, edge: 1.1, defaults: { blade: 'steel', hilt: 'steel', grip: '#141414' }, blurb: 'Thirty-four inches of ash, taped at the handle. It was made to hit a ball, and nobody has asked the ball.' },
  { id: 'putter', name: 'Putter', make: (GFX, o) => createPutter(GFX, { head: o.head, headMetal: o.bladeMetal, shaftMetal: o.bladeMetal, hiltMetal: o.hiltMetal, gripColor: o.gripColor, accentColor: o.accent }), signature: true, head: 0.3, reach: 0.82, power: 1.2, speed: 1.04, guard: 1, edge: 1.25, defaults: { blade: 'steel', hilt: 'steel', grip: '#1f1f24' }, blurb: 'A blade putter, tuned over forty years of Saturday mornings. It has never been used for this. It is very good at it.' },
  { id: 'morningstar', name: 'Morningstar', make: (GFX, o) => W.createMorningstar(GFX, { metal: o.bladeMetal, gripColor: o.gripColor }), signature: true, head: 0.24, reach: 1, power: 1.4, speed: 0.84, guard: 1.2, edge: 1.05, defaults: { blade: 'iron', hilt: 'iron', grip: '#633b2c' }, blurb: 'A spiked iron ball on a steel haft. It does not cut. It does not have to.' },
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

export const bladeById = (id) => BLADES.find((b) => b.id === id) ?? SIGNATURE.find((b) => b.id === id) ?? BLADES[0];

/** What a blade is made for: two hands or one (from the weapon itself). */
export const isTwoHanded = (weapon) => weapon?.handling?.hands === 'two-handed';

/**
 * Builds blade `id` in a finish `{ blade, hilt, grip }` (any part left out is the blade's own).
 * Returns the engine weapon, with `stats` (the BLADES entry) and `strike` (where along it the
 * cutting edge runs, from just above the guard to the point, in its own y).
 */
export function buildBlade(GFX, id, finish = {}) {
  const def = bladeById(id);
  if (def.fists) return { group: new GFX.Group(), stats: def, fists: true, strike: null };
  const f = { ...def.defaults, ...finish };
  // (Whatever else the finish names, a bat's wood or a putter's head, goes to the weapon as it is.)
  const { blade: _blade, hilt: _hilt, grip: _grip, ...rest } = f;
  const options = { ...rest, bladeMetal: f.blade, hiltMetal: f.hilt };
  if (f.grip && def.defaults.grip) options.gripColor = f.grip;
  const one = () => {
    const weapon = def.make(GFX, options);
    // Where it strikes with: its blade, from above the guard to the point (or its head, on the end of it).
    const box = new GFX.Box3().setFromObject(weapon.group);
    weapon.stats = def;
    // (A curved blade's point is off its axis: `bladeTip`, where the weapon says so, is where its strike ends.)
    weapon.strike = { base: def.head ? box.max.y - def.head : weapon.gripBounds.top + 0.05, tip: box.max.y - 0.01, tipX: weapon.bladeTip?.[0] ?? 0 };
    return weapon;
  };
  const weapon = one();
  // A pair: the other, for the left hand.
  if (def.pair) weapon.offhand = one();
  return weapon;
}

/** Every weapon there is to fight with: the armory's blades and the signature weapons. */
export const ALL_WEAPONS = Object.freeze([...BLADES, ...SIGNATURE]);

/**
 * Frees the vertex buffers of `object` (a fighter's own meshes: skinned on the CPU, so never shared).
 * Textures and materials are left alone: the engine shares and caches many of them.
 */
export function disposeGeometry(object) {
  object?.traverse?.((o) => o.geometry?.dispose?.());
}
