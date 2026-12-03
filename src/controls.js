/**
 * The controls, for one player or two. Player one plays on the keyboard and mouse, or on a
 * controller (the engine's input.js, with its controller rules); in Versus, player two plays on a
 * second controller (read straight from gamepad.js). Each gives the fighter an intent
 * (fighter.js) every frame, with the stick turned from the screen into the world by the camera.
 *
 * Pad (by place, so the same on any make): left stick moves; right stick turns and tilts the
 * camera, pressed to put it back; d-pad up and down zoom. West cuts, north is the heavy, east
 * kicks, south dodges; either right shoulder held guards; left trigger lets the Edge Art go, left
 * bumper taunts. Start pauses; Back (Select, View, −) shows the moves.
 *
 * Keys: WASD or arrows move; J cuts, K heavy, L kicks, Space dodges, Shift held guards, U Edge
 * Art, T taunt. Q and E turn the camera, + and − (or the wheel) zoom, right-drag turns and tilts,
 * C puts it back. Escape pauses, M mutes, Tab shows the moves.
 */
import { createInput } from 'madness-engine/input';
import { activePad, PAD, padLabel, readPad, rumble } from 'madness-engine/gamepad';

/** Each key and the presses it makes (one key can mean one thing in a menu and another in a fight). */
const KEY_PRESSES = {
  Enter: 'start', Space: ['start', 'dodge'], NumpadEnter: 'start',
  Escape: ['pause', 'back'], KeyP: 'pause', Backspace: 'back',
  KeyM: 'mute', KeyC: 'home', Tab: 'moves',
  KeyJ: 'light', KeyK: 'heavy', KeyL: 'kick', KeyU: 'art', KeyT: 'taunt',
  KeyZ: 'light', KeyX: 'heavy', KeyV: 'kick',
  BracketLeft: 'tabL', BracketRight: 'tabR', PageUp: 'tabL', PageDown: 'tabR',
  // The menus, a step a press.
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
};
const DIRECTIONS = ['up', 'down', 'left', 'right'];
const KEY_HOLDS = { ShiftLeft: 'block', ShiftRight: 'block' };

/** The pad's buttons, by what they do: places on the pad, as gamepad.js names them. */
export const PAD_BUTTONS = Object.freeze({
  light: 'west', heavy: 'north', kick: 'east', dodge: 'south',
  block: 'rb', rt: 'rt', art: 'lt', taunt: 'lb', pause: 'start', moves: 'back',
  start: 'south', back: 'east', tabL: 'lb', tabR: 'rb',
});

const padPresses = (b) => ({
  start: b(PAD.south), back: b(PAD.east), pause: b(PAD.start), home: b(PAD.rs), moves: b(PAD.back),
  light: b(PAD.west), heavy: b(PAD.north), kick: b(PAD.east), dodge: b(PAD.south), art: b(PAD.lt), taunt: b(PAD.lb),
  tabL: b(PAD.lb), tabR: b(PAD.rb),
});
const padHolds = (b) => ({ block: b(PAD.rb) || b(PAD.rt) });

/** The menus' directions from a stick: one step when it is pushed, then repeats while it is held. */
function stepper() {
  let was = null, wait = 0;
  return (x, y, dt) => {
    const dir = Math.abs(x) < 0.5 && Math.abs(y) < 0.5 ? null : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'up' : 'down';
    if (dir !== was) { was = dir; wait = 0.42; return dir; }
    if (!dir) return null;
    wait -= dt;
    if (wait <= 0) { wait = 0.11; return dir; }
    return null;
  };
}

/** The world direction of stick (x right, y up) on the screen, as seen from camera yaw `yaw`. */
export function toWorld(x, y, yaw) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return { mx: x * c - y * s, mz: -x * s - y * c };
}

const fresh = () => ({ mx: 0, mz: 0, light: false, heavy: false, kick: false, art: false, dodge: false, taunt: false, block: false });
const FIGHT = ['light', 'heavy', 'kick', 'art', 'dodge', 'taunt'];

/**
 * Player one: keys, mouse, and a controller. `surface` is the game's canvas host.
 * Each frame: `poll(dt, yaw)` reads everything, then `intent()`, `menu()`, `presses`, `view(dt)`.
 */
export function createPlayerOne(surface, { anchor = () => null } = {}) {
  /** The on-screen buttons held (a touch screen's guard). */
  const touchHeld = new Set();
  const input = createInput(surface, {
    anchor,
    presses: KEY_PRESSES,
    padPresses,
    holds: KEY_HOLDS,
    padHolds,
    dpad: false,
    padZoom: { in: [PAD.up], out: [PAD.down] },
  });
  const step = stepper();
  let stick = { x: 0, y: 0 }, yaw = 0, nav = [], presses = [];
  return {
    input,
    poll(dt, viewYaw) {
      yaw = viewYaw;
      stick = input.stick();
      presses = input.take();
      // In the menus: the keys a step a press; the pad's stick and d-pad a step, then repeating.
      nav = presses.filter((p) => DIRECTIONS.includes(p));
      const pad = input.pad;
      let nx = pad?.left[0] ?? 0, ny = pad?.left[1] ?? 0;
      if (pad) {
        if (pad.held(PAD.up)) ny = 1; else if (pad.held(PAD.down)) ny = -1;
        if (pad.held(PAD.left)) nx = -1; else if (pad.held(PAD.right)) nx = 1;
      }
      const d = step(nx, ny, dt);
      if (d) nav.push(d);
    },
    get presses() { return presses; },
    has(name) { return presses.includes(name); },
    /** The menu directions this frame ('up', 'down', 'left', 'right'), in order. */
    get nav() { return nav; },
    intent() {
      const out = fresh();
      Object.assign(out, toWorld(stick.x, stick.y, yaw));
      for (const p of presses) if (FIGHT.includes(p)) out[p] = true;
      out.block = input.held('block') || touchHeld.has('block');
      return out;
    },
    /** An on-screen button: pressed once, or (`hold`) held down or let go. */
    press: (name) => input.press(name),
    hold(name, on) { if (on) touchHeld.add(name); else touchHeld.delete(name); },
    view: (dt) => input.view(dt),
    get pad() { return input.pad; },
    /** What the button for `action` is called on what player one is holding: a key, or a pad's label. */
    label(action) {
      const pad = input.pad;
      if (pad && PAD_BUTTONS[action] !== undefined) return pad.label(PAD_BUTTONS[action]);
      return KEY_LABELS[action] ?? action;
    },
    usePad: (i) => input.usePad(i),
    rumble: (o) => input.rumble(o),
  };
}

export const KEY_LABELS = Object.freeze({
  light: 'J', heavy: 'K', kick: 'L', dodge: 'Space', block: 'Shift', art: 'U', taunt: 'T', pause: 'Esc', moves: 'Tab', start: 'Enter', back: 'Esc', tabL: '[', tabR: ']',
});

/** Player two, on the controller at `index` only. Same buttons as player one's pad. */
export function createPadPlayer(index) {
  let now = readPad(null), was = {}, presses = [], yaw = 0;
  const step = stepper();
  let nav = [];
  return {
    index,
    poll(dt, viewYaw) {
      yaw = viewYaw;
      const pads = navigator.getGamepads?.() ?? [];
      const pad = [...pads].find((p) => p && p.connected && p.index === index) ?? null;
      now = readPad(pad);
      presses = [];
      if (!pad) { nav = []; return; }
      const b = (i) => now.held(i);
      const map = padPresses(b);
      for (const k of Object.keys(map)) if (map[k] && !was[k]) presses.push(k);
      was = map;
      let nx = now.left[0], ny = now.left[1];
      if (b(PAD.up)) ny = 1; else if (b(PAD.down)) ny = -1;
      if (b(PAD.left)) nx = -1; else if (b(PAD.right)) nx = 1;
      const d = step(nx, ny, dt);
      nav = d ? [d] : [];
    },
    get connected() { return Boolean(now.pad); },
    get presses() { return presses; },
    has(name) { return presses.includes(name); },
    get nav() { return nav; },
    intent() {
      const out = fresh();
      Object.assign(out, toWorld(now.left[0], now.left[1], yaw));
      for (const p of presses) if (FIGHT.includes(p)) out[p] = true;
      out.block = now.held(PAD.rb) || now.held(PAD.rt);
      return out;
    },
    label(action) { return PAD_BUTTONS[action] !== undefined ? padLabel(PAD_BUTTONS[action], now.family) : action; },
    rumble: (o) => rumble(now.pad, o),
  };
}

/** The controllers plugged in, by index. */
export function connectedPads() {
  return [...(navigator.getGamepads?.() ?? [])].filter((p) => p && p.connected).map((p) => p.index);
}

export { activePad };
