/**
 * The bodies, built once and kept. A character's first body takes the engine a while to make (its
 * clothes are fitted to it, its hair grown), so each is built when first wanted and then handed
 * out again; two of the same (a mirror match) are two bodies. A fighter is made fresh for every
 * match round a kept body, with the blade it fights with.
 */
import { buildBody } from './cast.js';
import { buildBlade, disposeGeometry } from './blades.js';
import { createFighter } from './fighter.js';

export function createRoster(GFX, { detail = 0.7 } = {}) {
  /** Bodies by character id: each { body, busy }. */
  const kept = new Map();
  const roster = {
    detail,
    /** Whether a body for `def` is ready without building. */
    has(def) { return (kept.get(def.id) ?? []).some((k) => !k.busy); },
    /** A body for `def`, built if none is free. */
    take(def) {
      const list = kept.get(def.id) ?? [];
      kept.set(def.id, list);
      let k = list.find((x) => !x.busy);
      if (!k) { k = { body: buildBody(GFX, def, { detail: roster.detail }), busy: false }; list.push(k); }
      k.busy = true;
      return k.body;
    },
    /** Gives `body` back. */
    give(body) {
      for (const list of kept.values()) for (const k of list) if (k.body === body) k.busy = false;
      body.group.parent?.remove(body.group);
    },
    /** Builds `def`'s first body now if there isn't one (to warm up before it is wanted). */
    warm(def) {
      if ((kept.get(def.id) ?? []).length) return false;
      roster.give(roster.take(def));
      return true;
    },
    /** A fighter: `def`'s body holding blade `blade` in `finish`. */
    fighter(def, blade, finish) {
      const body = roster.take(def);
      const weapon = buildBlade(GFX, blade, finish);
      return createFighter(GFX, def, body, weapon);
    },
    /** Done with fighter `f`: its body back on the shelf, its blade thrown away. */
    release(f) {
      if (!f) return;
      f.root.parent?.remove(f.root);
      roster.give(f.body);
      f.weapon.group.parent?.remove(f.weapon.group);
      disposeGeometry(f.weapon.group);
    },
    /** Drops every body (a change of detail). */
    clear() {
      for (const list of kept.values()) for (const k of list) disposeGeometry(k.body.group);
      kept.clear();
    },
  };
  return roster;
}
