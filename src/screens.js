/**
 * Every menu screen. Each is built from the game (main.js), shown with `game.open(screen)`, and
 * steered by `nav(dir)` and `press(name)` from whichever player it listens to (`screen.player`).
 * What each looks at in 3D behind it (a fighter, a blade, a Final Cut) it asks of `game.preview`.
 */
import { h, list, cycle, esc } from './ui.js';
import { CAST, castById, isUnlocked } from './cast.js';
import { BLADES, FINISHES, GRIPS, bladeById } from './blades.js';
import { CUTS, MOVES, cutById } from './moves.js';
import { ARENAS } from './arena.js';
import { DIFFICULTIES, GRAPHICS, buy, freshSave } from './save.js';

/** What each move is called on the screen. */
export const MOVE_NAMES = Object.freeze({
  slash: 'Slash', thrust: 'Thrust', sweep: 'Sweep', rising: 'Rising Cut', men: 'Head Cut', chop: 'Cleave', smite: 'Smite',
  lunge: 'Lunge', riposte: 'Riposte', whirl: 'Whirlwind', 'front-kick': 'Front Kick', 'side-kick': 'Side Kick', 'back-kick': 'Spinning Back Kick',
  jab: 'Jab', cross: 'Cross', hook: 'Hook', 'spin-kick': 'Spinning Back Kick',
});
const STANCES = { kendo: 'Chudan (middle guard)', fencing: 'En garde', gedan: 'Gedan (low guard)', hasso: 'Hasso (shoulder guard)', jodan: 'Jodan (high guard)', waki: 'Waki (hidden guard)', boxing: 'Hands up' };

const steelTag = (save) => h('span', { class: 'steel' }, String(save.steel));
const kbd = (s) => `<kbd>${esc(s)}</kbd>`;
const meter = (v, most = 1.6, least = 0.6) => `<div class="meter"><i style="width:${Math.round(100 * Math.min(1, Math.max(0.05, (v - least) / (most - least))))}%"></i></div>`;
const isLocked = (game, def) => !isUnlocked(def, game.save.clears);
/** What it takes to meet a locked fighter. */
const toUnlock = (game, def) => { const n = def.unlock - game.save.clears; return n === 1 ? 'Clear the Arcade once more' : `Clear the Arcade ${n} more times`; };
/** Counts in words, for the title. */
const COUNT = { 9: 'Nine', 10: 'Ten', 11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen', 15: 'Fifteen', 16: 'Sixteen', 17: 'Seventeen', 18: 'Eighteen', 19: 'Nineteen', 20: 'Twenty' };

/** The press-start screen. */
export function titleScreen(game) {
  const el = h('div', { class: 'screen title-screen' },
    h('div', { class: 'logo shade', html: 'Swords, <em>Man.</em>' }),
    h('div', { class: 'tag shade' }, `${COUNT[CAST.length] ?? CAST.length} fighters. ${COUNT[BLADES.length] ?? BLADES.length} blades. One way to settle it.`),
    h('div', { class: 'press shade' }, game.touch ? 'Tap to begin' : `Press ${game.label('start')}`),
  );
  el.addEventListener('click', () => game.mainMenu());
  game.preview.title();
  return { el, nav() {}, press(name) { if (name === 'start' || name === 'tap') { game.sound.select(); game.mainMenu(); return true; } return false; } };
}

export function mainMenu(game) {
  const pads = game.pads().length;
  const menu = list([
    { label: 'Arcade', value: () => (game.save.clears ? `<b>${game.save.clears}</b> cleared` : 'Eight fights to win'), pick: () => game.selectFighter({ mode: 'arcade' }) },
    { label: 'Quick Fight', value: () => 'You against one', pick: () => game.selectFighter({ mode: 'quick' }) },
    { label: 'Versus', value: () => (game.pads().length ? 'Two players' : 'Two on one keyboard'), pick: () => game.selectFighter({ mode: 'versus' }) },
    { label: 'Armory', value: () => 'Blades · Finishes · Cuts', pick: () => game.armory() },
    { label: 'Options', pick: () => game.options() },
    { label: 'How to Play', pick: () => game.howTo() },
  ], { sound: game.sound, start: game.lastMain ?? 0, onFocus: (_, i) => { game.lastMain = i; } });
  const el = h('div', { class: 'screen main-menu' },
    h('div', { class: 'head' }, h('div', { class: 'logo shade', style: 'font-size:clamp(42px,7vw,84px)', html: 'Swords, <em>Man.</em>' }), steelTag(game.save)),
    menu.el,
    h('div', { class: 'foot shade', html: `${kbd(game.label('start'))} choose · ${kbd(game.label('back'))} back${pads ? ` · ${pads} controller${pads > 1 ? 's' : ''}` : ''} · Record ${game.save.record.wins}–${game.save.record.losses}` }),
  );
  return { el, nav: menu.nav, press(name) { if (name === 'back') { game.sound.back(); game.title(); return true; } return menu.press(name); }, refresh: menu.refresh };
}

/**
 * The fighters, three by three, and the one under the cursor shown big. `player` is who picks:
 * 'p1' or 'p2'. `onPick(def)`; `onBack()`.
 */
export function selectScreen(game, { title, player = 'p1', startId, onPick, onBack, loadoutFor, note = '' }) {
  let index = Math.max(0, CAST.findIndex((c) => c.id === startId));
  const cards = CAST.map((c, i) => {
    const card = h('div', { class: 'who-card', style: `--hue:${c.hue}` },
      h('b', {}, isLocked(game, c) ? '???' : c.name), h('small', {}, isLocked(game, c) ? `Clear the Arcade ×${c.unlock}` : c.title));
    card.addEventListener('pointerenter', () => { index = i; draw(); });
    card.addEventListener('click', () => { index = i; draw(); pick(); });
    return card;
  });
  const info = h('div', { class: 'card side-panel' });
  function draw() {
    cards.forEach((c, i) => {
      c.classList.toggle(player === 'p2' ? 'p2focus' : 'focus', i === index);
      c.classList.toggle('locked', isLocked(game, CAST[i]));
      c.classList.toggle('done', game.save.cleared.includes(CAST[i].id));
    });
    const c = CAST[index];
    if (isLocked(game, c)) {
      info.innerHTML = `<h2>???</h2><h3>Locked</h3><p>${c.boss ? 'Whoever made the swords. ' : ''}${toUnlock(game, c)}, with anyone, to meet them.</p>`;
      game.preview.none();
      return;
    }
    const load = loadoutFor(c);
    info.innerHTML = `<h2>${esc(c.name)}</h2><h3>${esc(c.title)}</h3><p>${esc(c.blurb)}</p>
      <div class="stats">
        <span>Health</span>${meter(c.health / 100, 1.4, 0.8)}
        <span>Speed</span>${meter(c.speed, 1.2, 0.8)}
        <span>Power</span>${meter(c.power, 1.25, 0.85)}
        <span>Stance</span><div>${esc(STANCES[c.stance] ?? c.stance)}</div>
        <span>Chain</span><div>${c.chain.map((m) => MOVE_NAMES[m]).join(' → ')}</div>
        <span>Heavy</span><div>${MOVE_NAMES[c.heavy]}</div>
        <span>Edge Art</span><div>${c.art.map((m) => MOVE_NAMES[m]).join(' → ')}</div>
        <span>Blade</span><div>${esc(bladeById(load.blade).name)}</div>
      </div>`;
    game.preview.fighter(c, load);
  }
  function pick() {
    const c = CAST[index];
    if (isLocked(game, c)) { game.sound.nope(); return; }
    game.sound.select();
    onPick(c);
  }
  const el = h('div', { class: 'screen' },
    h('div', { class: 'head' }, h('h1', { class: 'shade' }, title), player === 'p1' ? steelTag(game.save) : h('span', { class: 'steel', style: 'color:var(--p2)' }, 'Player 2')),
    h('div', { class: 'cols' }, h('div', { class: 'grid' }, cards), info),
    h('div', { class: 'foot shade', html: `${note}${kbd(game.label('start', player))} pick · ${kbd(game.label('back', player))} back` }),
  );
  draw();
  return {
    el, player,
    nav(dir) {
      // (As many to a row as the grid shows.)
      const cols = getComputedStyle(cards[0].parentElement).gridTemplateColumns.split(' ').length || 4, n = CAST.length;
      if (dir === 'left') index = (index + n - 1) % n;
      if (dir === 'right') index = (index + 1) % n;
      if (dir === 'up') index = (index + n - cols) % n;
      if (dir === 'down') index = (index + cols) % n;
      game.sound.move();
      draw();
    },
    press(name) {
      if (name === 'start') { pick(); return true; }
      if (name === 'back') { game.sound.back(); onBack(); return true; }
      return false;
    },
  };
}

export function arenaScreen(game, { onPick, onBack, player = 'p1', note = '' }) {
  const choices = [...ARENAS, { id: 'random', name: 'Random', blurb: 'Wherever the road goes.' }];
  const info = h('div', { class: 'card side-panel' });
  const focus = (a) => {
    info.innerHTML = `<h2>${esc(a.name)}</h2><p>${esc(a.blurb)}</p>`;
    game.preview.arena(a.id === 'random' ? null : a.id);
  };
  const menu = list(choices.map((a) => ({ label: a.name, pick: () => onPick(a.id === 'random' ? ARENAS[Math.floor(Math.random() * ARENAS.length)].id : a.id) })),
    { sound: game.sound, start: game.lastArena ?? 0, onFocus: (it, i) => { game.lastArena = i; focus(choices[i]); } });
  focus(choices[menu.index]);
  const el = h('div', { class: 'screen' },
    h('div', { class: 'head' }, h('h1', { class: 'shade' }, 'Where'), steelTag(game.save)),
    h('div', { class: 'cols' }, menu.el, info),
    h('div', { class: 'foot shade', html: `${esc(note)}${note ? ' ' : ''}${kbd(game.label('start', player))} fight · ${kbd(game.label('back', player))} back` }),
  );
  return { el, player, nav: menu.nav, press(name) { if (name === 'back') { game.sound.back(); onBack(); return true; } return menu.press(name); } };
}

const TABS = [
  { id: 'blades', name: 'Blades' },
  { id: 'blade', name: 'Blade Finish' },
  { id: 'hilt', name: 'Hilt Finish' },
  { id: 'grip', name: 'Grip' },
  { id: 'cuts', name: 'Final Cuts' },
];

/** The armory: buy and wear blades, finishes, grips, and the Final Cuts. */
export function armoryScreen(game, { onBack }) {
  const save = game.save;
  let tab = game.lastTab ?? 0;
  const tabsEl = h('div', { class: 'tabs' });
  const shop = h('div', { class: 'shop' });
  const info = h('div', { class: 'card side-panel' });
  const steel = steelTag(save);
  let menu = null;

  /** What is in a tab: { id, name, cost, kind, owned, worn, wear(), swatch, blurb, stats } */
  function goods(t) {
    const l = save.loadout;
    switch (TABS[t].id) {
      case 'blades': return BLADES.map((b) => ({ id: b.id, name: b.name, cost: b.cost, kind: 'blades', worn: l.blade === b.id, wear: () => { l.blade = b.id; }, blurb: b.blurb, blade: b, tryOn: { ...l, blade: b.id } }));
      case 'blade': case 'hilt': {
        const part = TABS[t].id;
        return FINISHES.map((f) => ({ id: f.id, name: f.name, cost: f.cost, kind: 'finishes', worn: l.finish[part] === f.id, wear: () => { l.finish[part] = f.id; }, blurb: `${f.name}, for the ${part === 'blade' ? 'blade' : 'guard and pommel'}. Bought once, worn on either.`, swatch: f.id, tryOn: { ...l, finish: { ...l.finish, [part]: f.id } } }));
      }
      case 'grip': return GRIPS.map((g) => ({ id: g.id, name: g.name, cost: g.cost, kind: 'grips', worn: l.finish.grip === g.id, wear: () => { l.finish.grip = g.id; }, blurb: `${g.name} leather on the grip. (Some blades are wrapped in something of their own.)`, color: g.id, tryOn: { ...l, finish: { ...l.finish, grip: g.id } } }));
      case 'cuts': return CUTS.map((c) => ({ id: c.id, name: c.name, cost: c.cost, kind: 'cuts', worn: l.cut === c.id, wear: () => { l.cut = c.id; }, blurb: c.blurb, cut: c }));
      default: return [];
    }
  }
  const owned = (g) => save.owned[g.kind].includes(g.id);
  const METAL = { steel: '#b8bec6', iron: '#6a6c70', pewter: '#9a9c98', bronze: '#a8703a', copper: '#c87a4a', brass: '#d8b04a', silver: '#e4e6ea', titanium: '#8a8e98', chrome: '#f4f6fa', gold: '#f2c14e', 'rose gold': '#e8a08a', platinum: '#dcdcd8' };

  function show(g) {
    if (!g) return;
    let stats = '';
    if (g.blade) {
      const b = g.blade;
      stats = `<div class="stats"><span>Power</span>${meter(b.power, 1.75, 0.9)}<span>Speed</span>${meter(b.speed, 1.15, 0.8)}<span>Guard</span>${meter(b.guard, 1.35, 0.9)}<span>Edge</span>${meter(b.edge, 1.5, 0.9)}<span>Hands</span><div>${/great/.test(b.id) ? 'Two' : 'One'}</div></div>`;
    }
    const state = g.worn ? 'Worn' : owned(g) ? `Yours · ${kbd(game.label('start'))} to wear` : save.steel >= g.cost ? `◆ ${g.cost} · ${kbd(game.label('start'))} to buy` : `◆ ${g.cost} · ${g.cost - save.steel} more to go`;
    info.innerHTML = `<h2>${esc(g.name)}</h2><p>${esc(g.blurb)}</p>${stats}<p style="margin-top:12px">${state}</p>`;
    if (g.cut) game.preview.cut(g.cut.id);
    else game.preview.blade(g.tryOn);
  }

  function build() {
    game.lastTab = tab;
    tabsEl.innerHTML = '';
    tabsEl.append(h('span', { class: 'kb', html: kbd(game.label('tabL')) }));
    TABS.forEach((t, i) => tabsEl.append(h('button', { class: i === tab ? 'on' : '', onclick: () => { tab = i; game.sound.move(); build(); } }, t.name)));
    tabsEl.append(h('span', { class: 'kb', html: kbd(game.label('tabR')) }));
    const items = goods(tab);
    menu = list(items.map((g) => ({
      label: () => `${g.swatch ? `<span class="swatch" style="background:${METAL[g.swatch]}"></span>` : g.color ? `<span class="swatch" style="background:${g.color}"></span>` : ''}${esc(g.name)}`,
      value: () => (goods(tab).find((x) => x.id === g.id).worn ? '<span class="tick">✓ worn</span>' : owned(g) ? 'owned' : `<span class="price${save.steel < g.cost ? ' short' : ''}">◆ ${g.cost}</span>`),
      pick: () => {
        if (!owned(g)) {
          if (!buy(save, g.kind, g.id, g.cost)) { game.sound.nope(); return; }
          game.sound.buy();
        }
        g.wear();
        game.persist();
        steel.textContent = String(save.steel);
        const now = goods(tab);
        menu.refresh();
        show(now[menu.index]);
      },
    })), { sound: game.sound, start: Math.max(0, items.findIndex((g) => g.worn)), onFocus: (_, i) => show(goods(tab)[i]) });
    shop.innerHTML = '';
    shop.append(menu.el);
    show(items[menu.index]);
  }
  build();

  const el = h('div', { class: 'screen' },
    h('div', { class: 'head' }, h('h1', { class: 'shade' }, 'Armory'), steel),
    tabsEl,
    h('div', { class: 'cols' }, shop, info),
    h('div', { class: 'foot shade', html: `${kbd(game.label('start'))} buy / wear · ${kbd(game.label('tabL'))} ${kbd(game.label('tabR'))} or ← → change shelf · ${kbd(game.label('back'))} back` }),
  );
  const turn = (by) => { tab = (tab + by + TABS.length) % TABS.length; game.sound.move(); build(); };
  return {
    el,
    nav(dir) { if (dir === 'left') turn(-1); else if (dir === 'right') turn(1); else menu.nav(dir); },
    press(name) {
      if (name === 'back') { game.sound.back(); onBack(); return true; }
      if (name === 'tabL') { turn(-1); return true; }
      if (name === 'tabR') { turn(1); return true; }
      return menu.press(name);
    },
  };
}

export function optionsScreen(game, { onBack }) {
  const s = game.save.settings;
  const set = () => { game.persist(); game.applySettings(); };
  const times = [30, 45, 60, 99, 0];
  const levels = Object.keys(DIFFICULTIES);
  let erase = 0;
  const pct = (v) => `<b>${Math.round(v * 100)}%</b>`;
  const step = (k, by) => { s[k] = Math.round(Math.min(1, Math.max(0, s[k] + by)) * 10) / 10; set(); };
  const menu = list([
    { label: 'Difficulty', value: () => `<b>${DIFFICULTIES[s.difficulty].name}</b> · pays ×${DIFFICULTIES[s.difficulty].pay}`, left: () => { s.difficulty = cycle(levels, s.difficulty, -1); set(); }, right: () => { s.difficulty = cycle(levels, s.difficulty, 1); set(); } },
    { label: 'Rounds to Win', value: () => `<b>${s.rounds}</b>`, left: () => { s.rounds = cycle([1, 2, 3], s.rounds, -1); set(); }, right: () => { s.rounds = cycle([1, 2, 3], s.rounds, 1); set(); } },
    { label: 'Round Time', value: () => `<b>${s.time ? `${s.time}s` : 'None'}</b>`, left: () => { s.time = cycle(times, s.time, -1); set(); }, right: () => { s.time = cycle(times, s.time, 1); set(); } },
    { label: 'Music', value: () => pct(s.music), left: () => step('music', -0.1), right: () => step('music', 0.1) },
    { label: 'Effects', value: () => pct(s.sfx), left: () => step('sfx', -0.1), right: () => step('sfx', 0.1) },
    { label: 'Screen Shake', value: () => `<b>${s.shake ? 'On' : 'Off'}</b>`, left: () => { s.shake = !s.shake; set(); }, right: () => { s.shake = !s.shake; set(); } },
    { label: 'Blade Trails', value: () => `<b>${s.trails ? 'On' : 'Off'}</b>`, left: () => { s.trails = !s.trails; set(); }, right: () => { s.trails = !s.trails; set(); } },
    { label: 'Graphics', value: () => `<b>${GRAPHICS[s.graphics].name}</b>`, left: () => { s.graphics = cycle(Object.keys(GRAPHICS), s.graphics, -1); set(); }, right: () => { s.graphics = cycle(Object.keys(GRAPHICS), s.graphics, 1); set(); } },
    { label: 'Model Detail', value: () => `<b>${s.detail >= 1 ? 'High' : 'Standard'}</b>`, left: () => { s.detail = s.detail >= 1 ? 0.7 : 1; set(); }, right: () => { s.detail = s.detail >= 1 ? 0.7 : 1; set(); } },
    { label: () => (erase ? 'Really erase everything?' : 'Erase Save'), value: () => (erase ? `<b>${kbd(game.label('start'))} again to erase</b>` : 'Steel, blades, record'), pick: () => {
      if (!erase) { erase = 1; return; }
      erase = 0;
      Object.assign(game.save, freshSave());
      game.persist(); game.applySettings();
      game.sound.back();
    } },
    { label: 'Back', pick: () => onBack() },
  ], { sound: game.sound, onFocus: () => { erase = 0; } });
  const el = h('div', { class: 'screen' },
    h('div', { class: 'head' }, h('h1', { class: 'shade' }, 'Options')),
    menu.el,
    h('div', { class: 'foot shade', html: `← → change · ${kbd(game.label('back'))} back` }),
  );
  return { el, nav: menu.nav, press(name) { if (name === 'back') { game.sound.back(); onBack(); return true; } return menu.press(name); } };
}

/** What each button does, for the pad and the keys. */
function controlsTable(game) {
  const pad = (a) => kbd(game.padLabel(a));
  const rows = [
    ['Move', 'Left stick', 'WASD / arrows'],
    ['Cut (light chain, press again to chain on)', pad('light'), `${kbd('J')} or ${kbd('Z')}`],
    ['Heavy', pad('heavy'), `${kbd('K')} or ${kbd('X')}`],
    ['Kick (breaks a guard)', pad('kick'), `${kbd('L')} or ${kbd('V')}`],
    ['Dodge (with a direction to sidestep)', pad('dodge'), kbd('Space')],
    ['Guard (hold)', `${pad('block')} or ${kbd(game.padLabel('rt'))}`, kbd('Shift')],
    ['Edge Art (when the Edge is full)', pad('art'), kbd('U')],
    ['Taunt', pad('taunt'), kbd('T')],
    ['Camera: turn and tilt', 'Right stick', `${kbd('Q')} ${kbd('E')} · right-drag`],
    ['Camera: zoom', 'D-pad up / down', `${kbd('+')} ${kbd('−')} · wheel`],
    ['Camera: back to the fight', 'Right stick press', kbd('C')],
    ['Pause', pad('pause'), kbd('Esc')],
    ['Moves', pad('moves'), kbd('Tab')],
    ['Mute', '', kbd('M')],
  ];
  return `<table><tr><th></th><th>Controller</th><th>Keys</th></tr>${rows.map(([a, p, k]) => `<tr><td>${a}</td><td>${p}</td><td>${k}</td></tr>`).join('')}</table>`;
}

export function howToScreen(game, { onBack }) {
  const body = h('div', { class: 'help card', html: `
    <h2>The fight</h2>
    <p>Take their health to nothing to win a round; win enough rounds to win the match. The clock runs out: whoever has more left takes the round.</p>
    <p><b>Cut</b> starts your chain; press it again as each cut lands to run the chain on. <b>Heavy</b> is slow and hits hard: it knocks a fighter down if it catches them winding up (a counter). A <b>kick</b> goes straight through a guard.</p>
    <p><b>Guard</b> takes blows on your blade instead of your body; they wear the guard meter down, and an empty guard breaks. Put the guard up just as the blade arrives and it is a <b>parry</b>: they are thrown off, open for you.</p>
    <p><b>Dodge</b> with a direction to sidestep a cut, or with none to hop back. For a moment in it, nothing touches you.</p>
    <p>Landing cuts, taking them and guarding fill your <b>Edge</b>. Full, the Edge Art button lets go a run of cuts no guard can stop.</p>
    <h2>The Final Cut</h2>
    <p>The blow that wins the match puts them on their knees. You have a moment: press <b>Heavy</b> for your Final Cut. Buy more in the Armory, or bow and let them up.</p>
    <h2>Steel</h2>
    <p>Rounds, matches, perfect rounds and Final Cuts pay steel, more on harder difficulties. Spend it in the Armory on blades (heavier hitting, quicker, better at guarding, faster to the Edge), finishes for the blade and hilt, grip leathers, and Final Cuts.</p>
    <h2>Controls</h2>
    ${controlsTable(game)}` });
  const el = h('div', { class: 'screen' }, h('div', { class: 'head' }, h('h1', { class: 'shade' }, 'How to Play')), body,
    h('div', { class: 'foot shade', html: `${kbd(game.label('back'))} back` }));
  return {
    el,
    nav(dir) { if (dir === 'up') el.scrollBy(0, -80); if (dir === 'down') el.scrollBy(0, 80); },
    press(name) { if (name === 'back' || name === 'start') { game.sound.back(); onBack(); return true; } return false; },
  };
}

/** A character's moves, with the buttons for them. */
export function moveList(game, def, cutId) {
  const k = (a) => kbd(game.label(a));
  const cut = cutById(cutId);
  return `<dl class="moves">
    <dt>${k('light')} ${k('light')} ${k('light')}</dt><dd><b>${def.chain.map((m) => MOVE_NAMES[m]).join(' → ')}</b></dd>
    <dt>${k('heavy')}</dt><dd><b>${MOVE_NAMES[def.heavy]}</b> · knocks down on a counter · chains off any cut</dd>
    <dt>${k('kick')}</dt><dd><b>${MOVE_NAMES[def.kick]}</b> · through any guard</dd>
    <dt>${k('art')}</dt><dd><b>Edge Art: ${def.art.map((m) => MOVE_NAMES[m]).join(' → ')}</b> · when the Edge is full</dd>
    <dt>${k('block')}</dt><dd><b>Guard</b> · just as it lands: <b>Parry</b></dd>
    <dt>${k('dodge')}</dt><dd><b>Dodge</b> · with a direction, sidestep</dd>
    <dt>${k('taunt')}</dt><dd><b>Taunt</b> · a little Edge, if you live through it</dd>
    <dt>${k('heavy')}</dt><dd>on the deciding knockout: <b>Final Cut (${esc(cut.name)})</b></dd>
  </dl>`;
}

export function pauseScreen(game, { def, cutId, onResume, onQuit, onRestart }) {
  const moves = h('div', { class: 'card side-panel', html: `<h2>${esc(def.name)}</h2><h3>${esc(def.title)}</h3>${moveList(game, def, cutId)}` });
  const menu = list([
    { label: 'Resume', pick: onResume },
    { label: 'Restart Match', pick: onRestart },
    { label: 'Reset Camera', pick: () => { game.resetCamera(); onResume(); } },
    { label: 'Quit to Menu', pick: onQuit },
  ], { sound: game.sound });
  const el = h('div', { class: 'screen' }, h('div', { class: 'head' }, h('h1', { class: 'shade' }, 'Paused')), h('div', { class: 'cols' }, menu.el, moves));
  return { el, dim: true, nav: menu.nav, press(name) { if (name === 'back' || name === 'pause') { game.sound.back(); onResume(); return true; } return menu.press(name); } };
}

/** After a match: who won, what it paid, what is new, and where next. */
export function resultsScreen(game, { title, tone = '', lines = [], total = null, news = [], options }) {
  const earn = lines.length ? h('div', { class: 'earn shade', html: lines.map(([a, b]) => `<span>${esc(a)}</span><span>◆ ${b}</span>`).join('') + (total !== null ? `<span class="total">Steel</span><span class="total">◆ ${total}</span>` : '') }) : null;
  const menu = list(options.map((o) => ({ label: o.label, pick: o.pick })), { sound: game.sound });
  const el = h('div', { class: 'screen results' },
    h('div', { class: `big shade`, style: tone ? `color:var(--${tone})` : '' }, title),
    earn,
    news.map((n) => h('div', { class: 'news shade' }, n)),
    h('div', { style: 'margin-top:16px' }, menu.el),
  );
  return { el, dim: true, nav: menu.nav, press: menu.press };
}

/** A line on the results when the steel now buys something new in the armory, or null. */
export function affordable(save) {
  const blade = BLADES.find((b) => !save.owned.blades.includes(b.id) && b.cost <= save.steel);
  if (blade) return `Steel enough for the ${blade.name}`;
  const cut = CUTS.find((c) => !save.owned.cuts.includes(c.id) && c.cost <= save.steel);
  if (cut) return `Steel enough for ${cut.name}`;
  return null;
}

/** Before an Arcade fight: who is next, and how far there is to go. */
export function ladderCard(game, { at, total, foe }) {
  return `${esc(foe.name)}<small>Fight ${at + 1} of ${total}${foe.boss ? ' · the last' : ''} — ${esc(foe.title)}</small>`;
}

export { castById };
