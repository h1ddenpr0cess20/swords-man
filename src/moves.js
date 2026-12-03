/**
 * What a fighter can do, as the engine's human performs it. Each move names the engine's attack
 * (a swing from people/human/motion.js or a fighting move from people/human/martial.js) and says
 * how it plays in a fight:
 *
 * - `time`: seconds the whole move takes at speed 1 (the clip's t runs 0..1 over it).
 * - `active`: the part of t in which the blade (or the foot) can land. When in it it does land is
 *   up to where the blade actually is (combat.js): they were read off each move's real path
 *   (tools/probe.mjs), so a step to the side can make a cut miss.
 * - `reach`: how far apart (middle to middle, meters) the move lands best; `step`: how far the
 *   fighter may close in over the wind-up to get there (and `back`, give ground).
 * - `damage`, `guard` (what it takes off a block's guard meter), `stun` (seconds the one hit
 *   reels), `push` (meters they are driven back), `down` (it knocks them off their feet).
 * - `cancel`: from when in t the next move of a chain may follow.
 * - `kind`: 'light', 'heavy', 'kick' (cannot be blocked: it breaks a guard) or 'art'.
 */
export const MOVES = Object.freeze({
  slash: { attack: 'slash', time: 0.62, active: [0.27, 0.42], reach: 1.4, step: 0.35, damage: 7, guard: 12, stun: 0.34, push: 0.18, cancel: 0.5 },
  thrust: { attack: 'thrust', time: 0.56, active: [0.25, 0.38], reach: 1.45, step: 0.4, damage: 6, guard: 10, stun: 0.3, push: 0.22, cancel: 0.46 },
  sweep: { attack: 'sweep', time: 0.68, active: [0.25, 0.4], reach: 1.4, step: 0.35, damage: 8, guard: 13, stun: 0.36, push: 0.2, cancel: 0.52 },
  rising: { attack: 'rising', time: 0.66, active: [0.24, 0.4], reach: 1.2, step: 0.4, damage: 8, guard: 12, stun: 0.38, push: 0.18, cancel: 0.52 },
  men: { attack: 'men', time: 0.72, active: [0.24, 0.38], reach: 1.2, step: 0.45, damage: 9, guard: 14, stun: 0.38, push: 0.2, cancel: 0.54 },
  chop: { attack: 'chop', time: 0.92, active: [0.33, 0.5], reach: 1.15, step: 0.45, damage: 14, guard: 30, stun: 0.55, push: 0.4, cancel: 0.7, heavy: true },
  smite: { attack: 'smite', time: 0.96, active: [0.3, 0.45], reach: 1.25, step: 0.45, damage: 15, guard: 32, stun: 0.55, push: 0.45, cancel: 0.72, heavy: true },
  lunge: { attack: 'lunge', time: 1.0, active: [0.28, 0.66], reach: 1.6, step: 0.3, damage: 13, guard: 26, stun: 0.5, push: 0.5, cancel: 0.75, heavy: true },
  riposte: { attack: 'riposte', time: 1.1, active: [0.4, 0.76], reach: 1.6, step: 0.3, damage: 13, guard: 26, stun: 0.5, push: 0.5, cancel: 0.8, heavy: true },
  whirl: { attack: 'whirl', time: 1.15, active: [0.34, 0.68], reach: 1.3, step: 0.4, damage: 14, guard: 30, stun: 0.5, push: 0.5, cancel: 0.8, heavy: true },
  'front-kick': { attack: 'front-kick', time: 0.7, active: [0.22, 0.55], reach: 0.8, step: 0.7, damage: 5, guard: 0, stun: 0.6, push: 0.55, cancel: 0.7, kick: true },
  'side-kick': { attack: 'side-kick', time: 0.75, active: [0.22, 0.6], reach: 0.8, step: 0.7, damage: 6, guard: 0, stun: 0.6, push: 0.65, cancel: 0.72, kick: true },
  'back-kick': { attack: 'back-kick', time: 0.85, active: [0.3, 0.7], reach: 0.95, step: 0.6, damage: 7, guard: 0, stun: 0.65, push: 0.7, cancel: 0.78, kick: true },
});

/** How much more an Edge Art's moves hurt, and that no guard stops them. */
export const ART = Object.freeze({ damage: 1.6, speed: 1.1 });

/**
 * The Final Cuts: what the winner does to end it, the one beaten on their knees. Each is a list of
 * steps, `{ attack, time, stance? }` (or `{ bow, time }`), and `strike`: which step and when in it
 * the one on their knees goes down (none for a bow: they are let up).
 */
export const CUTS = Object.freeze([
  { id: 'bow', name: 'The Bow', cost: 0, blurb: 'A bow, and you let them up. Gracious.', steps: [{ bow: 'rei', time: 2.2 }], spare: true },
  { id: 'salute', name: 'The Salute', cost: 250, blurb: 'Fist to palm. Respect, with an edge.', steps: [{ bow: 'salute', time: 1.8 }], spare: true },
  { id: 'men', name: 'Head Cut', cost: 450, blurb: 'Straight down, from as high as it goes.', steps: [{ attack: 'men', time: 1.1, stance: 'jodan' }, { attack: 'chiburi', time: 1.2, stance: 'kendo' }], strike: [0, 0.3] },
  { id: 'whirl', name: 'Whirlwind', cost: 800, blurb: 'One full turn, the blade out level.', steps: [{ attack: 'whirl', time: 1.5, stance: 'hasso' }], strike: [0, 0.6] },
  { id: 'iaido', name: 'Iaido', cost: 1300, blurb: 'Drawn, cut, shaken clean and put away before they fall.', steps: [{ attack: 'nukitsuke', time: 0.9, stance: 'iai' }, { attack: 'chiburi', time: 1.1, stance: 'kendo' }, { attack: 'noto', time: 1.4, stance: 'iai' }], strike: [0, 0.3], late: 1.4 },
  { id: 'riposte', name: 'Last Word', cost: 1700, blurb: 'Parried, then the lunge. A fencer\'s goodbye.', steps: [{ attack: 'riposte', time: 1.6, stance: 'fencing' }], strike: [0, 0.5] },
]);

export const cutById = (id) => CUTS.find((c) => c.id === id) ?? CUTS[0];
