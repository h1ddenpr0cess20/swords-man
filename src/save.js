/**
 * What you have earned and what you carry: steel (the money), the blades, finishes, grips and Final
 * Cuts you own, the loadout you fight with, and how far you have got. Kept in one browser save slot
 * (the engine's storage.js), checked on the way in so an old or broken save never breaks the game.
 */
import { saveSlot } from 'madness-engine/storage';
import { BLADES, FINISHES, GRIPS } from './blades.js';
import { CUTS } from './moves.js';

const slot = saveSlot('swords-man.v1');

/** Steel for each result. */
export const PAY = Object.freeze({ round: 30, roundLost: 10, match: 120, perfect: 60, cut: 50, arcade: 600, versus: 40 });

/** How sharp the picture is drawn: the most device pixels a CSS pixel gets. */
export const GRAPHICS = Object.freeze({
  low: { name: 'Low', pixelRatio: 1 },
  balanced: { name: 'Balanced', pixelRatio: 1.5 },
  high: { name: 'High', pixelRatio: 2 },
});

export const DIFFICULTIES = Object.freeze({
  easy: { name: 'Easy', react: 0.45, aggression: 0.6, guard: 0.5, parry: 0.04, pay: 0.75 },
  normal: { name: 'Normal', react: 0.28, aggression: 0.85, guard: 0.85, parry: 0.14, pay: 1 },
  hard: { name: 'Hard', react: 0.16, aggression: 1.05, guard: 1.1, parry: 0.32, pay: 1.4 },
});

export function freshSave() {
  return {
    steel: 0,
    owned: {
      blades: BLADES.filter((b) => !b.cost).map((b) => b.id),
      finishes: FINISHES.filter((f) => !f.cost).map((f) => f.id),
      grips: GRIPS.filter((g) => !g.cost).map((g) => g.id),
      cuts: CUTS.filter((c) => !c.cost).map((c) => c.id),
    },
    loadout: { blade: 'plain', finish: { blade: 'steel', hilt: 'iron', grip: '#633b2c' }, cut: 'bow' },
    fighter: 'kaito',
    cleared: [],
    clears: 0,
    record: { wins: 0, losses: 0, cuts: 0 },
    settings: { difficulty: 'normal', rounds: 2, time: 60, music: 0.6, sfx: 0.9, shake: true, trails: true, detail: 0.7, graphics: 'balanced' },
  };
}

/** `raw` (whatever was in the slot) made safe: anything missing or of the wrong kind is the fresh save's. */
export function checkSave(raw) {
  const base = freshSave();
  if (!raw || typeof raw !== 'object') return base;
  const list = (v, known, start) => [...new Set([...start, ...(Array.isArray(v) ? v.filter((x) => known.includes(x)) : [])])];
  const out = {
    ...base,
    steel: Number.isFinite(raw.steel) && raw.steel >= 0 ? Math.floor(raw.steel) : 0,
    owned: {
      blades: list(raw.owned?.blades, BLADES.map((b) => b.id), base.owned.blades),
      finishes: list(raw.owned?.finishes, FINISHES.map((f) => f.id), base.owned.finishes),
      grips: list(raw.owned?.grips, GRIPS.map((g) => g.id), base.owned.grips),
      cuts: list(raw.owned?.cuts, CUTS.map((c) => c.id), base.owned.cuts),
    },
    fighter: typeof raw.fighter === 'string' ? raw.fighter : base.fighter,
    cleared: Array.isArray(raw.cleared) ? raw.cleared.filter((x) => typeof x === 'string') : [],
    // (How many times the Arcade has been cleared, by anyone: older saves kept only who had, so at least that many.)
    clears: Math.max(Number.isFinite(raw.clears) ? Math.floor(raw.clears) : 0, Array.isArray(raw.cleared) ? raw.cleared.length : 0),
    record: { ...base.record, ...Object.fromEntries(Object.entries(raw.record ?? {}).filter(([k, v]) => k in base.record && Number.isFinite(v))) },
    settings: { ...base.settings, ...Object.fromEntries(Object.entries(raw.settings ?? {}).filter(([k, v]) => k in base.settings && typeof v === typeof base.settings[k])) },
  };
  if (!DIFFICULTIES[out.settings.difficulty]) out.settings.difficulty = 'normal';
  out.settings.rounds = Math.min(3, Math.max(1, Math.round(out.settings.rounds)));
  out.settings.detail = out.settings.detail >= 1 ? 1 : 0.7;
  for (const k of ['music', 'sfx']) out.settings[k] = Math.min(1, Math.max(0, out.settings[k]));
  if (![0, 30, 45, 60, 99].includes(out.settings.time)) out.settings.time = 60;
  if (!GRAPHICS[out.settings.graphics]) out.settings.graphics = 'balanced';
  // The loadout only names what is owned.
  const l = raw.loadout ?? {};
  const own = (v, kind, fallback) => (out.owned[kind].includes(v) ? v : fallback);
  out.loadout = {
    blade: own(l.blade, 'blades', base.loadout.blade),
    finish: {
      blade: own(l.finish?.blade, 'finishes', base.loadout.finish.blade),
      hilt: own(l.finish?.hilt, 'finishes', base.loadout.finish.hilt),
      grip: own(l.finish?.grip, 'grips', base.loadout.finish.grip),
    },
    cut: own(l.cut, 'cuts', base.loadout.cut),
  };
  return out;
}

export function loadSave() {
  return checkSave(slot.read());
}

export function writeSave(save) {
  return slot.write(save);
}

/** Buys `id` of `kind` ('blades', 'finishes', 'grips', 'cuts') at `cost`, if it can be afforded. */
export function buy(save, kind, id, cost) {
  if (save.owned[kind].includes(id)) return true;
  if (save.steel < cost) return false;
  save.steel -= cost;
  save.owned[kind].push(id);
  return true;
}
