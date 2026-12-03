/**
 * Swords, Man. — the game: the stage, the screens, and the fight.
 *
 *     npm install && npm run dev
 *
 * `?renderer=webgl` forces WebGL 2; `?lowres` draws at one pixel per CSS pixel.
 */
import * as GFX from 'madness-engine/gfx';
import { createStage } from 'madness-engine/stage';
import { padLabel } from 'madness-engine/gamepad';

import { FIGHT_VIEW, createFightCamera } from './camera.js';
import { ARENAS, arenaById, buildArena } from './arena.js';
import { CAST, castById, isUnlocked } from './cast.js';
import { bladeById, buildBlade, disposeGeometry } from './blades.js';
import { cutById, cutFor } from './moves.js';
import { createBrain } from './ai.js';
import { createMatch, CPU_CUTS, SLOW } from './match.js';
import { DIFFICULTIES, GRAPHICS, PAY, loadSave, writeSave } from './save.js';
import { createPlayerOne, createPadPlayer, createKeysPlayer, connectedPads, livePads, PAD_BUTTONS, KEY_LABELS } from './controls.js';
import { createSound, MENU_MUSIC } from './sound.js';
import { createFx, createTrail } from './fx.js';
import { createHud } from './hud.js';
import { createRoster } from './roster.js';
import * as S from './screens.js';

const params = new URLSearchParams(location.search);
const host = document.getElementById('game');
const loading = document.getElementById('loading');
const menuRoot = document.getElementById('menu');
const forging = document.getElementById('forging');
const touch = matchMedia?.('(pointer: coarse)').matches ?? false;

const save = loadSave();
let stage;
try {
  stage = await createStage(host, { view: FIGHT_VIEW.createView(), fixtures: 4, label: 'swords-man', pixelRatio: params.has('lowres') ? 1 : GRAPHICS[save.settings.graphics].pixelRatio });
} catch (err) {
  loading.classList.add('error');
  loading.querySelector('span').textContent = `This browser can't draw the game (it needs WebGPU or WebGL 2): ${err.message}`;
  throw err;
}
const cam = createFightCamera(stage);
const fx = createFx(GFX, stage.scene);
const sound = createSound(save.settings);
const hud = createHud();
const roster = createRoster(GFX, { detail: save.settings.detail });
const v3 = new GFX.Vector3();

// Sound can start only on a click or a key.
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => sound.wake());
// Tab is the moves list here, not the browser's focus.
addEventListener('keydown', (e) => { if (e.code === 'Tab') e.preventDefault(); });

// ———————————————————————————————————————————————— players

/** Where on the screen a world point is, in CSS pixels. */
function toScreen(x, y, z) {
  v3.set(x, y, z).project(stage.camera);
  return { x: (v3.x * 0.5 + 0.5) * host.clientWidth, y: (-v3.y * 0.5 + 0.5) * host.clientHeight, behind: v3.z > 1 };
}
const p1 = createPlayerOne(host, {
  // On a touch screen, a finger held on the fight pushes your fighter toward it.
  anchor: () => (touch && fight && fight.sides[0].control === 'p1' ? toScreen(fight.fighters[0].x, 1, fight.fighters[0].z) : null),
});
/**
 * Versus: who plays on what. While they pick, every keyboard and controller there is (`devices`:
 * the whole keyboard, and a player for each pad) can steer the screen, and the one that picks a
 * fighter is that player's: `one` and `two`, once both have picked (two on one keyboard: a side each).
 * `from` is whichever is being read, so a pick knows what it came from.
 */
let vs = null;
function versusStart() {
  versusEnd();
  vs = { devices: new Map([['keys', createKeysPlayer('whole')]]), one: null, two: null, oneFrom: null, from: null, split: false };
}
/** Forgets player two's controls (and player one's, if the keyboard was split for them). */
function versusUnpick() {
  if (!vs) return;
  if (vs.split) { vs.one.dispose(); vs.two.dispose(); }
  vs.one = vs.two = null; vs.split = false;
}
function versusEnd() {
  if (!vs) return;
  versusUnpick();
  for (const d of vs.devices.values()) d.dispose?.();
  vs = null;
}
/** The keyboard and the controllers plugged in, each read this frame; and the players, if not among them. */
function versusPoll(dt, yaw) {
  if (!vs) return;
  const pads = connectedPads();
  for (const i of pads) if (!vs.devices.has(i)) vs.devices.set(i, createPadPlayer(i));
  for (const [k, d] of vs.devices) if (k !== 'keys' && !pads.includes(k) && d !== vs.one && d !== vs.two) vs.devices.delete(k);
  const polled = new Set();
  for (const d of [...vs.devices.values(), vs.one, vs.two]) if (d && !polled.has(d)) { polled.add(d); d.poll(dt, yaw); }
}
/** What `d` is, in words, for the screens. */
function versusOn(d) {
  if (!d) return '';
  if (d.keys === 'whole') return 'the keyboard';
  if (d.keys === 'left') return 'the left of the keyboard (WASD; F, G, H, R; Space dodges, left Shift guards)';
  if (d.keys === 'right') return 'the right of the keyboard (the arrows; comma, period, slash, quote; right Ctrl dodges, right Shift guards)';
  const pads = livePads();
  return pads.length > 1 ? `controller ${pads.indexOf(d.index) + 1}` : 'the controller';
}

for (const b of document.querySelectorAll('#touch [data-press]')) {
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); sound.wake(); p1.press(b.dataset.press); });
}
for (const b of document.querySelectorAll('#touch [data-hold]')) {
  const on = (v) => (e) => { e.preventDefault(); e.stopPropagation(); p1.hold(b.dataset.hold, v); b.classList.toggle('held', v); };
  b.addEventListener('pointerdown', on(true));
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, on(false));
}

// ———————————————————————————————————————————————— arenas

const arenas = new Map();
let arena = null;
function useArena(id) {
  const def = arenaById(id);
  if (arena?.def === def) return arena;
  arena?.leave();
  if (!arenas.has(def.id)) arenas.set(def.id, buildArena(GFX, stage, def));
  arena = arenas.get(def.id);
  arena.enter();
  fx.setWeather(def.weather ?? def.mood.weather ?? null);
  return arena;
}

// ———————————————————————————————————————————————— what stands behind the menus

/**
 * One thing at a time: a fighter in their stance (or doing a Final Cut), or a blade turning in the
 * light. Bodies the roster hasn't built yet are built a frame or two after "Forging…" is up.
 */
const preview = (() => {
  let shown = null; // { kind, key, fighter?, weapon?, pivot? }
  let pending = null;
  let clock = 0;
  const holder = new GFX.Group();
  stage.scene.add(holder);

  function clear() {
    if (!shown) return;
    if (shown.fighter) roster.release(shown.fighter);
    if (shown.pivot) { holder.remove(shown.pivot); disposeGeometry(shown.weapon.group); }
    shown = null;
  }

  /**
   * Shows what `make` makes, as `key`. One that takes building (`slow`) waits until the cursor has rested on it
   * a moment, so running the cursor along the fighters builds none of those it passes over; then the forge sign
   * goes up for a frame (so it is drawn) before the build.
   */
  function want(kind, key, make, { slow = false } = {}) {
    if (shown?.key === key || pending?.key === key) return;
    pending = { kind, key, make, wait: slow ? 0.3 : 0, slow, sign: false };
    forging.classList.remove('on');
  }

  function makeFighter(def, load) {
    const f = roster.fighter(def, load.blade, load.finish);
    f.reset(false);
    f.place(0, 0, 0);
    holder.add(f.root);
    return f;
  }

  return {
    get shown() { return shown; },
    title() {
      useArena(ARENAS[(save.record.wins + save.record.losses) % ARENAS.length].id);
      const def = castById(save.fighter);
      const load = loadoutFor(def, true);
      want('title', `title:${def.id}:${JSON.stringify(load)}`, () => ({ fighter: makeFighter(def, load) }), { slow: !roster.has(def) });
    },
    fighter(def, load) {
      want('fighter', `fighter:${def.id}:${JSON.stringify(load)}`, () => ({ fighter: makeFighter(def, load) }), { slow: !roster.has(def) });
    },
    cut(cutId) {
      const def = castById(save.fighter);
      const load = loadoutFor(def, true);
      want('cut', `cut:${def.id}:${cutId}:${JSON.stringify(load)}`, () => {
        const f = makeFighter(def, load);
        return { fighter: f, cut: cutById(cutId) };
      }, { slow: !roster.has(def) });
    },
    blade(load) {
      want('blade', `blade:${JSON.stringify(load)}`, () => {
        const weapon = buildBlade(GFX, load.blade, load.finish);
        const pivot = new GFX.Group();
        const tilt = new GFX.Group();
        weapon.group.position.y = -(weapon.strike.tip + weapon.gripBounds.bottom) / 2;
        tilt.add(weapon.group);
        tilt.rotation.z = -0.9;
        pivot.add(tilt);
        pivot.position.set(0, 1.25, 0);
        holder.add(pivot);
        return { weapon, pivot, length: weapon.strike.tip - weapon.gripBounds.bottom };
      });
    },
    arena(id) { if (id) useArena(id); },
    none() { pending = null; clear(); forging.classList.remove('on'); },
    clear() { pending = null; clear(); forging.classList.remove('on'); },

    update(dt) {
      clock += dt;
      if (pending) {
        pending.wait -= dt;
        if (pending.wait <= 0 && pending.slow && !pending.sign) { pending.sign = true; forging.classList.add('on'); }
        else if (pending.wait <= 0) {
          const p = pending;
          pending = null;
          clear();
          shown = { kind: p.kind, key: p.key, ...p.make() };
          forging.classList.remove('on');
          dt = 0;
        }
      }
      if (!shown) return;
      const view = stage.view;
      if (shown.fighter) {
        const f = shown.fighter;
        if (shown.cut) stepPreviewCut(f, shown, dt);
        else if (shown.kind === 'title' && f.state === 'idle' && clock % 9 < dt) f.to('taunt');
        else if (f.state === 'taunt' && f.since > 1.6) f.to('idle');
        if (f.state === 'taunt') f.since += dt;
        f.pose(dt);
        // The camera round the front of them, the fighter to the right of the menus.
        const yaw = shown.kind === 'title' ? 0.35 + clock * 0.12 : shown.cut ? 1.1 + Math.sin(clock * 0.2) * 0.25 : 0.45 + Math.sin(clock * 0.25) * 0.22;
        const off = shown.kind === 'title' ? 0 : -0.55;
        view.aim.yaw = yaw;
        view.aim.pitch = shown.cut ? 0.18 : 0.1;
        view.aim.zoom = shown.cut ? 0.42 : 0.33;
        const rx = Math.cos(yaw), rz = -Math.sin(yaw);
        stage.target.set(f.x + rx * off, shown.cut ? 0.95 : 1.05, f.z + rz * off);
      } else if (shown.pivot) {
        shown.pivot.rotation.y = clock * 0.6;
        view.aim.yaw = 0.2;
        view.aim.pitch = 0.08;
        view.aim.zoom = Math.max(0.16, shown.length * 0.17);
        const rx = Math.cos(0.2), rz = -Math.sin(0.2);
        stage.target.set(-rx * shown.length * 0.35, 1.25, -rz * shown.length * 0.35);
      }
      view.step(dt);
    },
  };

  /** A Final Cut in the armory, done on nobody, over and over. */
  function stepPreviewCut(f, s, dt) {
    if (!f.cut) {
      s.rest = (s.rest ?? 0.6) - dt;
      if (s.rest > 0) return;
      f.cut = { def: s.cut, steps: s.cut.steps, i: 0, t: 0 };
      f.to('cut');
    }
    const c = f.cut;
    c.t += dt / c.steps[c.i].time;
    if (c.t >= 1) {
      if (c.i < c.steps.length - 1) { c.i++; c.t = 0; } else { f.cut = null; f.to('idle'); s.rest = 1.2; }
    }
  }
})();

// ———————————————————————————————————————————————— loadouts

/** What `def` fights with: your loadout if it is you (`mine`), else their own blade (and theirs always, a signature weapon). */
function loadoutFor(def, mine) {
  if (mine && !bladeById(def.blade).signature) return { blade: save.loadout.blade, finish: { ...save.loadout.finish } };
  return { blade: def.blade, finish: { ...def.finish } };
}

// ———————————————————————————————————————————————— screens

let screen = null;
function open(s) {
  screen = s;
  menuRoot.innerHTML = '';
  if (s) {
    menuRoot.append(s.el);
    menuRoot.className = `on${s.dim ? ' dim' : ''}`;
  } else menuRoot.className = '';
}

/** The game, as the screens see it. */
const game = {
  save, sound, touch, preview,
  lastMain: 0,
  open,
  pads: livePads,
  persist: () => writeSave(save),
  label(action, player = 'p1') {
    // In Versus, once both have picked: on what each of them plays.
    if (vs?.two && (player === 'p1' || player === 'p2')) return (player === 'p2' ? vs.two : vs.one).label(action);
    return p1.label(action);
  },
  padLabel(action) { return padLabel(PAD_BUTTONS[action] ?? action, p1.pad?.family ?? 'generic'); },
  applySettings() {
    const s = save.settings;
    sound.setVolume('music', s.music);
    sound.setVolume('sfx', s.sfx);
    if (roster.detail !== s.detail) { preview.clear(); roster.clear(); roster.detail = s.detail; }
    // (Only on a change: setting it reallocates the drawing buffer.)
    const ratio = params.has('lowres') ? 1 : Math.min(globalThis.devicePixelRatio || 1, GRAPHICS[s.graphics].pixelRatio);
    if (stage.renderer.getPixelRatio() !== ratio) stage.renderer.setPixelRatio(ratio);
  },
  resetCamera() { cam.reset(); },
  title() { versusEnd(); leaveFight(); sound.intensity(0); sound.music(MENU_MUSIC); open(S.titleScreen(game)); },
  mainMenu() { versusEnd(); leaveFight(); sound.intensity(0); sound.music(MENU_MUSIC); preview.title(); open(S.mainMenu(game)); },
  armory() {
    open(S.armoryScreen(game, { onBack: () => game.mainMenu() }));
  },
  options() { preview.title(); open(S.optionsScreen(game, { onBack: () => game.mainMenu() })); },
  howTo() { preview.title(); open(S.howToScreen(game, { onBack: () => game.mainMenu() })); },
  selectFighter(opts) { selectFlow(opts); },
};

/** Choosing who fights, by mode, then off to the fight. */
function selectFlow({ mode }) {
  p1.usePad(null);
  const versus = mode === 'versus';
  if (versus) versusStart(); else versusEnd();
  // In Versus, every keyboard and controller steers the picking (main.js: step).
  const show = (s) => { s.vs = versus; open(s); };
  const who = (n) => (!versus ? '' : n === 1 ? 'Player one: pick on the keyboard or a controller. '
    : 'Player two: pick on yours (pick for both on one, and player two gets the other). ');

  const back = () => game.mainMenu();
  const pickYou = () => { versusUnpick(); if (vs) vs.oneFrom = null; show(S.selectScreen(game, {
    title: mode === 'arcade' ? 'Arcade' : mode === 'versus' ? 'Player 1' : 'Quick Fight · You',
    startId: save.fighter,
    loadoutFor: (d) => loadoutFor(d, true),
    note: mode === 'arcade' ? 'Eight fights, the last one hard. ' : who(1),
    onBack: back,
    onPick: (you) => {
      // What picked it is player one's (a click: the keyboard).
      if (vs) vs.oneFrom = vs.from ?? vs.devices.get('keys');
      save.fighter = you.id;
      game.persist();
      if (mode === 'arcade') startArcade(you);
      else pickFoe(you);
    },
  })); };
  /**
   * What picked player two's fighter is theirs. If it is what player one picked on (one picking for
   * both), player two gets the other: another controller, or the keyboard, or (player one on the
   * keyboard and no controller) half of it each.
   */
  const claimTwo = () => {
    // (Only a controller someone has used: not every device that says it is one is.)
    const live = livePads(), one = vs.oneFrom, pads = [...vs.devices.values()].filter((d) => live.includes(d.index));
    let two = vs.from ?? vs.devices.get('keys');
    if (two === one) two = pads.find((d) => d !== one) ?? (one.keys ? null : vs.devices.get('keys'));
    if (two) { vs.one = one; vs.two = two; vs.split = false; }
    else { vs.one = createKeysPlayer('left'); vs.two = createKeysPlayer('right'); vs.split = true; }
  };
  const pickFoe = (you) => { versusUnpick(); show(S.selectScreen(game, {
    title: mode === 'versus' ? 'Player 2' : 'Quick Fight · Against',
    player: mode === 'versus' ? 'p2' : 'p1',
    startId: game.lastFoe ?? CAST.filter((c) => isUnlocked(c, save.clears)).find((c, i, list) => list[i - 1]?.id === you.id)?.id ?? CAST[0].id,
    loadoutFor: (d) => loadoutFor(d, false),
    note: who(2),
    onBack: pickYou,
    onPick: (foe) => { game.lastFoe = foe.id; if (vs) claimTwo(); pickArena(you, foe); },
  })); };
  const pickArena = (you, foe) => show(S.arenaScreen(game, {
    player: versus ? 'both' : 'p1',
    note: vs?.two ? `Player one on ${versusOn(vs.one)}. Player two on ${versusOn(vs.two)}.` : '',
    onBack: () => pickFoe(you),
    onPick: (arenaId) => startFight({
      mode,
      sides: [
        { def: you, load: loadoutFor(you, true), cut: save.loadout.cut, control: 'p1' },
        { def: foe, load: loadoutFor(foe, false), cut: mode === 'versus' ? save.loadout.cut : CPU_CUTS[foe.id], control: mode === 'versus' ? 'p2' : 'cpu' },
      ],
      arena: arenaId,
    }),
  }));
  pickYou();
}

// ———————————————————————————————————————————————— arcade

let arcade = null;
/** How many fights an Arcade run is before the last. */
const ARCADE_FOES = 7;
function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function startArcade(you) {
  // Seven of the others, then whoever made the swords.
  const others = shuffle(CAST.filter((c) => c.id !== you.id && !c.boss && isUnlocked(c, save.clears)).map((c) => c.id)).slice(0, ARCADE_FOES);
  const ladder = you.boss ? others : [...others, 'smith'];
  arcade = { you: you.id, ladder, at: 0, earned: 0 };
  nextArcade();
}
function nextArcade() {
  const you = castById(arcade.you), foe = castById(arcade.ladder[arcade.at]);
  const last = arcade.at === arcade.ladder.length - 1;
  startFight({
    mode: 'arcade',
    sides: [
      { def: you, load: loadoutFor(you, true), cut: save.loadout.cut, control: 'p1' },
      { def: foe, load: loadoutFor(foe, false), cut: CPU_CUTS[foe.id], control: 'cpu' },
    ],
    arena: last ? 'yard' : ARENAS[arcade.at % ARENAS.length].id,
    card: S.ladderCard(game, { at: arcade.at, total: arcade.ladder.length, foe }),
  });
}

// ———————————————————————————————————————————————— the fight

let fight = null;
let paused = false;

function leaveFight() {
  if (!fight) return;
  for (const f of fight.fighters) roster.release(f);
  for (const t of [...fight.trails, ...fight.trailsL]) t?.dispose();
  fx.clear();
  hud.show(false);
  hud.banner(null);
  hud.prompt(null);
  fight = null;
  paused = false;
  stage.shake = 0;
}

const frames = (n) => new Promise((resolve) => { const step = () => (n-- <= 0 ? resolve() : requestAnimationFrame(step)); step(); });

/** Builds the fighters (behind "Forging…" if any is new) and starts the match. */
async function startFight(cfg) {
  open(null);
  preview.clear();
  leaveFight();
  const needsBuild = cfg.sides.some((s) => !roster.has(s.def)) || (cfg.sides[0].def.id === cfg.sides[1].def.id);
  hud.show(true);
  hud.setup(cfg.sides.map((s) => ({ def: s.def })), save.settings.rounds);
  if (cfg.card) hud.banner(cfg.card, { time: 99 });
  if (needsBuild) { forging.classList.add('on'); await frames(3); }
  useArena(cfg.arena);
  sound.music(arena.def.id);
  const fighters = cfg.sides.map((s) => roster.fighter(s.def, s.load.blade, s.load.finish));
  forging.classList.remove('on');
  for (const f of fighters) stage.scene.add(f.root);
  const level = DIFFICULTIES[save.settings.difficulty];
  const sides = cfg.sides.map((s, i) => ({ ...s, brain: s.control === 'cpu' ? createBrain(fighters[i], level) : null }));
  const trails = fighters.map((f) => createTrail(GFX, stage.scene, f.def.hue));
  // (A second, for a weapon in the left hand.)
  const trailsL = fighters.map((f) => (f.weapon.offhand ? createTrail(GFX, stage.scene, f.def.hue) : null));
  fight = { cfg, sides, fighters, trails, trailsL, hitstop: 0, time: 0, closeness: 0, over: false };
  fight.match = createMatch(fighters, {
    rounds: save.settings.rounds, time: save.settings.time,
    cuts: sides.map((s) => s.cut), cpu: sides.map((s) => s.control === 'cpu'),
    emit: onEvent,
  });
  hud.setup(fighters, save.settings.rounds, cfg.mode === 'versus' ? ['Player 1', 'Player 2'] : ['', '']);
  fight.match.start();
  cam.reset();
  cam.close = 0;
  cam.focus = null;
  for (let i = 0; i < 2; i++) { for (const f of fighters) f.pose(0); }
  cam.frame(fighters[0], fighters[1], 0, true);
}

const robot = (f) => f.def.kind === 'robot';
const human = (i) => fight && fight.sides[i].control !== 'cpu';
const sideOf = (f) => fight.fighters.indexOf(f);

function popAt(f, text, color) {
  const at = toScreen(f.x, 2.05, f.z);
  if (!at.behind) hud.pop(text, at.x, at.y, color);
}

function shake(amount) { if (save.settings.shake) stage.shake = Math.max(stage.shake, amount); }

function rumble(f, strong, weak, duration) {
  const i = sideOf(f);
  const c = fight.sides[i].control;
  if (c === 'p1') (vs?.one ?? p1).rumble({ strong, weak, duration });
  else if (c === 'p2') vs?.two?.rumble({ strong, weak, duration });
}

/** What the match says happened: the sound, the sparks, the words. */
function onEvent(name, d) {
  if (!fight) return;
  const m = fight.match;
  switch (name) {
    case 'intro': hud.banner(`${fight.fighters[0].def.name}<small>versus ${fight.fighters[1].def.name}</small>`, { time: 2 }); break;
    case 'ready':
      hud.banner(d.last ? 'Final Round' : `Round ${d.round}`, { time: 1.4 });
      // Back to their marks: the camera with them, player one on the left again.
      if (d.round > 1) cam.frame(fight.fighters[0], fight.fighters[1], 0, true);
      break;
    case 'fight': hud.banner('Fight!', { tone: 'gold', time: 0.8 }); sound.bell(); break;
    case 'swing': sound.swing(d.move?.def.heavy, d.blade?.speed ?? 1); break;
    case 'kick': sound.kick(); break;
    case 'dodge': sound.step(); break;
    case 'taunt': sound.taunt(); break;
    case 'art': sound.art(); popAt(d, 'Edge Art', '#9fe8ff'); shake(0.05); break;
    case 'edgeReady': sound.ready(); if (human(sideOf(d))) popAt(d, 'Edge ready', '#9fe8ff'); break;
    case 'hit':
      sound.hit(d.heavy || d.art, robot(d.b));
      fx.hit(d.at, { heavy: d.heavy, robot: robot(d.b), color: d.b.def.accent ?? '#ccc' });
      fight.hitstop = d.heavy || d.art ? 0.09 : 0.05;
      shake(d.heavy ? 0.08 : 0.04);
      if (d.counter) popAt(d.b, 'Counter', '#ffb04a');
      rumble(d.b, d.heavy ? 0.8 : 0.4, 0.6, d.heavy ? 220 : 120);
      rumble(d.a, 0.1, 0.3, 80);
      break;
    case 'block':
      sound.clang(d.heavy);
      fx.sparks(d.at, d.heavy ? 20 : 10);
      fight.hitstop = 0.035;
      rumble(d.b, 0.15, 0.4, 70);
      break;
    case 'parry':
      sound.parry();
      fx.sparks(d.at, 30, 4.2);
      fight.hitstop = 0.12;
      shake(0.05);
      popAt(d.b, 'Parry', '#fff4c8');
      rumble(d.b, 0.2, 0.7, 120);
      break;
    case 'break':
      sound.thud();
      fx.ring(d.b.x, d.b.z, '#ff8a6a', 1.2);
      if (!d.kick) fx.sparks(d.at, 24, 3.5);
      fight.hitstop = 0.06;
      shake(0.06);
      popAt(d.b, 'Guard break', '#ff8a6a');
      rumble(d.b, 0.6, 0.6, 180);
      break;
    case 'down':
      sound.hit(true, robot(d.b));
      setTimeout(() => sound.fall(), 450);
      fx.hit(d.at, { heavy: true, robot: robot(d.b), color: d.b.def.accent ?? '#ccc' });
      fx.ring(d.b.x, d.b.z, '#ffffff', 1.8);
      fight.hitstop = 0.1;
      shake(0.1);
      popAt(d.b, d.art ? 'Edge Art' : 'Down', '#ffffff');
      rumble(d.b, 1, 0.8, 300);
      break;
    case 'ko':
      sound.ko();
      setTimeout(() => sound.fall(), 700);
      fx.hit(d.at, { heavy: true, robot: robot(d.b), color: d.b.def.accent ?? '#ccc' });
      fx.ring(d.b.x, d.b.z, '#ffd27a', 2.4);
      fight.hitstop = 0.14;
      shake(0.14);
      rumble(d.b, 1, 1, 450);
      break;
    case 'roundKo': hud.banner('K.O.', { tone: 'red', sub: d.perfect ? 'Perfect' : '', time: 2 }); break;
    case 'time': hud.banner('Time', { sub: d.winner === null ? 'A draw' : `${fight.fighters[d.winner].def.name} takes it`, time: 2 }); break;
    case 'finish': {
      hud.banner('K.O.', { tone: 'red', sub: d.perfect ? 'Perfect' : '', time: 1.4 });
      if (human(d.winner)) {
        const who = fight.sides[d.winner].control;
        setTimeout(() => { if (fight?.match.phase === 'finish') hud.prompt(`Final Cut · ${cutFor(fight.fighters[d.winner], d.cut).name} &nbsp;<kbd>${esc(game.label('heavy', who))}</kbd>`); }, 600);
      }
      break;
    }
    case 'cut': hud.prompt(null); hud.banner(d.cut.name, { tone: 'gold', time: 1.6 }); break;
    case 'cutStrike':
      sound.finalCut();
      m.slow = SLOW.time * 1.3;
      fx.sparks(d.b.root.position.clone().setY(1.2), 16, 2.5);
      shake(0.08);
      break;
    case 'cutFall': sound.fall(); fx.ring(d.b.x, d.b.z, '#ffffff', 2.2); break;
    case 'noCut': hud.prompt(null); break;
    case 'over': fight.over = true; setTimeout(() => results(d.winner), 200); break;
    default: break;
  }
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** The match is over: pay out, and the screen for what next. */
function results(winner) {
  if (!fight) return;
  const { cfg, match } = fight;
  const mode = cfg.mode;
  const level = DIFFICULTIES[save.settings.difficulty];
  const lines = [];
  const news = [];
  const youWon = winner === 0;
  if (mode === 'versus') {
    lines.push(['A match played', PAY.versus]);
  } else {
    const won = match.results.filter((r) => r.winner === 0).length;
    const lost = match.results.filter((r) => r.winner === 1).length;
    const perfect = match.results.filter((r) => r.winner === 0 && r.perfect).length;
    if (won) lines.push([`Rounds won × ${won}`, Math.round(won * PAY.round * level.pay)]);
    if (lost) lines.push([`Rounds lost × ${lost}`, Math.round(lost * PAY.roundLost * level.pay)]);
    if (perfect) lines.push([`Perfect × ${perfect}`, Math.round(perfect * PAY.perfect * level.pay)]);
    if (youWon) lines.push(['The match', Math.round(PAY.match * level.pay)]);
    if (youWon && match.cutDone) lines.push([`Final Cut: ${cutById(match.cutDone).name}`, Math.round(PAY.cut * level.pay)]);
    save.record[youWon ? 'wins' : 'losses']++;
    if (youWon && match.cutDone) save.record.cuts++;
  }
  let total = lines.reduce((s, [, v]) => s + v, 0);
  const options = [];
  let title = mode === 'versus' ? `Player ${winner + 1} wins` : youWon ? 'You win' : 'You lose';
  let tone = mode === 'versus' ? '' : youWon ? 'gold' : 'blood';
  const again = () => startFight(cfg);
  const change = () => selectFlow({ mode });
  const menu = () => { arcade = null; game.mainMenu(); };
  // Off to spend it, between Arcade fights; back to the results after.
  const armory = () => { leaveFight(); open(S.armoryScreen(game, { onBack: () => { preview.title(); open(shown); } })); };
  if (mode === 'arcade') {
    if (youWon) {
      arcade.at++;
      if (arcade.at >= arcade.ladder.length) {
        const bonus = Math.round(PAY.arcade * level.pay);
        lines.push(['Arcade cleared', bonus]);
        total += bonus;
        if (!save.cleared.includes(arcade.you)) save.cleared.push(arcade.you);
        save.clears++;
        title = 'Arcade cleared';
        // Who that lets in.
        for (const c of CAST.filter((c) => c.unlock === save.clears)) news.push(`${c.name}, ${c.title}, will fight for you now.`);
        const next = CAST.filter((c) => !isUnlocked(c, save.clears)).sort((a, b) => a.unlock - b.unlock)[0];
        if (next) news.push(`Clear it ${next.unlock - save.clears === 1 ? 'once more' : `${next.unlock - save.clears} more times`} to meet someone new.`);
        options.push({ label: 'Main Menu', pick: menu });
      } else {
        options.push({ label: `Next: ${castById(arcade.ladder[arcade.at]).name} (${arcade.at + 1}/${arcade.ladder.length})`, pick: () => nextArcade() });
        options.push({ label: 'Armory', pick: armory });
        options.push({ label: 'Quit Arcade', pick: menu });
      }
    } else {
      options.push({ label: 'Continue', pick: () => nextArcade() });
      options.push({ label: 'Armory', pick: armory });
      options.push({ label: 'Give Up', pick: menu });
    }
  } else {
    options.push({ label: 'Rematch', pick: again });
    options.push({ label: 'Change Fighters', pick: change });
    options.push({ label: 'Main Menu', pick: menu });
  }
  save.steel += total;
  game.persist();
  // What the steel will now buy.
  const can = S.affordable(save);
  if (can) news.push(can);
  // The fighters stay behind the results, the winner crowing.
  const shown = S.resultsScreen(game, { title, tone, lines, total, news, options });
  hud.show(false);
  open(shown);
}

// ———————————————————————————————————————————————— pausing

function pause() {
  if (!fight || fight.over || paused) return;
  paused = true;
  const side = fight.sides[0];
  open(S.pauseScreen(game, {
    def: side.def, cutId: side.cut,
    onResume: () => { paused = false; open(null); },
    onRestart: () => { paused = false; startFight(fight.cfg); },
    onQuit: () => { paused = false; arcade = null; game.mainMenu(); },
  }));
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.querySelector('#touch [data-press="pause"]')?.addEventListener('click', () => pause());

// ———————————————————————————————————————————————— the loop

const none = () => ({ mx: 0, mz: 0, light: false, heavy: false, kick: false, art: false, dodge: false, taunt: false, block: false });
let time = 0;

/** How long the game's own work takes a frame, in milliseconds (a running average). */
const perf = { ms: 0, dt: 0 };
function frame(dt) {
  const t0 = performance.now();
  step(dt);
  perf.ms += (performance.now() - t0 - perf.ms) * 0.05;
  perf.dt += (dt - perf.dt) * 0.05;
}

function step(dt) {
  time += dt;
  const yaw = stage.view.yaw;
  p1.poll(dt, yaw);
  // (Which controllers are being used: a device that only says it is one is never handed a player.)
  livePads();
  versusPoll(dt, yaw);
  if (p1.has('mute')) sound.toggleMute();

  // The menus, steered by whoever they listen to.
  let menuTook = false;
  if (screen) {
    menuTook = true;
    // A press that opens another screen is spent on it: the one it opens hears nothing till next frame
    // (or player two's pick in Versus would pick the arena too, the same button still down).
    const shown = screen, still = () => screen === shown;
    if (vs && screen.vs) {
      // Versus picks: any keyboard or controller steers, and the one that picks is that player's (vs.from).
      for (const d of vs.devices.values()) {
        vs.from = d;
        for (const n of d.nav) if (still()) screen.nav(n);
        for (const p of d.presses) if (!still() || screen.press(p)) break;
        if (!still()) break;
      }
      vs.from = null;
      // Escape backs out, whoever's screen it is.
      if (still() && p1.has('back')) screen.press('back');
    } else {
      for (const d of p1.nav) if (still()) screen.nav(d);
      for (const p of p1.presses) if (!still() || screen.press(p)) break;
    }
  }

  if (fight) updateFight(dt, menuTook);
  else {
    preview.update(dt);
    fx.update(dt);
  }
  arena?.update(time, stage.target);
  fx.weather(dt, stage.target.x, stage.target.z);
  stage.shake *= Math.exp(-dt * 14);
}

function updateFight(dt, menuTook) {
  const { match, fighters, sides, trails, trailsL } = fight;
  if (!menuTook && !paused && !screen && ['pause', 'moves'].some((k) => p1.has(k) || vs?.one?.has(k) || vs?.two?.has(k))) pause();
  if (p1.has('home')) cam.reset();

  if (!paused) {
    let scale = 1;
    if (fight.hitstop > 0) { fight.hitstop -= dt; scale = 0.04; }
    const gdtGuess = dt * scale * match.scale;
    const intents = sides.map((s, i) => {
      if (fight.over) return none();
      if (s.control === 'p1') return vs?.one ? vs.one.intent() : p1.intent();
      if (s.control === 'p2') return vs?.two ? vs.two.intent() : none();
      return s.brain(gdtGuess, fighters[1 - i]);
    });
    const gdt = match.update(dt * scale, intents);
    fx.update(gdt);

    // The trails, behind blades that are swinging.
    fighters.forEach((f, i) => {
      if (save.settings.trails && (f.state === 'attack' || f.state === 'cut') && f.strikeNow && !f.weapon.fists && !f.move?.def.kick) trails[i].push(f.strikeNow[0], f.strikeNow[1], gdt, f.state === 'cut' ? 1 : 0.85);
      else trails[i].fade(dt);
      if (trailsL[i]) {
        if (save.settings.trails && f.state === 'attack' && f.strikeNowL && f.move?.windows.length > 1) trailsL[i].push(f.strikeNowL[0], f.strikeNowL[1], gdt, 0.85);
        else trailsL[i].fade(dt);
      }
    });
  }

  // The camera: the player's turn and zoom over the framing; in close for a Final Cut.
  cam.steer(p1.view(dt));
  const close = ['finish', 'cut'].includes(match.phase) || (match.phase === 'over' && match.cutDone) ? 1 : 0;
  fight.closeness += (close - fight.closeness) * (1 - Math.exp(-dt * 2.5));
  cam.close = fight.closeness;
  // The music heats with the fight: up as the health runs down, hottest in a deciding round and at its end.
  const low = Math.min(...fighters.map((f) => f.health / f.maxHealth));
  const deciding = match.wins.some((w) => w >= save.settings.rounds - 1);
  sound.intensity(['finish', 'cut', 'over'].includes(match.phase) ? 1 : 0.35 + 0.45 * (1 - low) + (deciding ? 0.25 : 0));
  const [a, b] = fighters;
  cam.frame(a, b, dt);
  hud.update(match, dt);
  if (match.phase !== 'finish') hud.prompt(null);
}

// ———————————————————————————————————————————————— go

game.applySettings();

// The cast is built here, behind the loading screen, and each drawn once (a speck where the camera looks)
// so their shaders are compiled and textures sent: a body takes the engine a second or more to make the first
// time, and in the menus that would hold the cursor.
{
  useArena(ARENAS[(save.record.wins + save.record.losses) % ARENAS.length].id);
  const label = loading.querySelector('span');
  // (Those not yet met are made when they are: there is nothing to see of them till then.)
  const met = CAST.filter((c) => isUnlocked(c, save.clears));
  for (const [i, c] of met.entries()) {
    label.textContent = `Forging the cast · ${i + 1} of ${met.length}`;
    // (A frame between each, so the loading screen is drawn and stays alive.)
    await new Promise((done) => requestAnimationFrame(() => setTimeout(done, 0)));
    const f = roster.fighter(c, c.blade, c.finish);
    f.reset(false);
    f.place(stage.target.x, stage.target.z, 0);
    f.root.scale.setScalar(1e-3);
    stage.scene.add(f.root);
    f.pose(0);
    stage.look();
    stage.render();
    f.root.scale.setScalar(1);
    roster.release(f);
  }
}

open(S.titleScreen(game));
sound.music(MENU_MUSIC);
// The game's own loop, at most 60 frames a second: a faster screen gets no more work than a 60 Hz one.
{
  let last = null, due = 0;
  stage.renderer.setAnimationLoop((now) => {
    // (A millisecond early counts, so a screen at that rate draws every frame.)
    if (now < due - 1) return;
    due = Math.max(due + 1000 / 60, now - 1000 / 60);
    const dt = last === null ? 0 : Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    frame(dt);
    stage.look();
    stage.render();
  });
}
loading.classList.add('hidden');

// For tests and the curious.
globalThis.swordsman = { game, stage, useArena, perf, get fight() { return fight; }, roster, save, startFight, castById };
