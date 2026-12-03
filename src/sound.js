/**
 * Every sound in the game, made on the spot (the engine's audio.js: no samples), and the music:
 * the engine's band playing each arena's own theme (its mood's), and a theme of its own in the
 * menus.
 */
import { createAudio } from 'madness-engine/audio';
import { createBand as createBandIII, THEMES as THEMES_III } from 'madness-engine/music/band.rocknroller-iii';
import { createBand as createBandII, THEMES as THEMES_II } from 'madness-engine/music/band.rocknroller-ii';

/** The engine's bands, by the name a mood gives (`mood.music.band`), with their songs. */
const BANDS = {
  'music/band.rocknroller-iii': { make: createBandIII, themes: THEMES_III },
  'music/band.rocknroller-ii': { make: createBandII, themes: THEMES_II },
};
const rand = (a, b) => a + Math.random() * (b - a);

export function createSound(settings) {
  const bands = {};
  let wanted = null;
  const audio = createAudio({
    storageKey: 'swords-man.muted',
    glue: true,
    volume: { music: settings.music, sfx: settings.sfx },
    onWake: () => { if (wanted) play(wanted); },
  });
  const band = (name) => {
    if (!audio.ctx) return null;
    if (!bands[name]) bands[name] = (BANDS[name] ?? BANDS['music/band.rocknroller-iii']).make(audio.ctx, audio.music, audio.noise);
    return bands[name];
  };
  let playing = null;
  function play(music) {
    wanted = music;
    if (!audio.ctx) return;
    const key = `${music.band}:${music.theme}`;
    if (playing === key) return;
    for (const b of Object.values(bands)) b.stop();
    const themes = (BANDS[music.band] ?? BANDS['music/band.rocknroller-iii']).themes;
    band(music.band)?.start(themes[music.theme] ?? Object.values(themes)[0], music.tempo);
    playing = key;
  }

  const s = {
    audio,
    wake: () => audio.wake(),
    /** Plays a mood's music ({ band, theme, tempo }), unless it is already playing. */
    music: play,
    stopMusic() { wanted = null; playing = null; for (const b of Object.values(bands)) b.stop(); },
    setVolume(which, v) { audio.setVolume(which, v); },
    toggleMute() { audio.setMuted(!audio.muted); return audio.muted; },

    /** A blade through the air: a breathy sweep, lower and longer for a heavy. */
    swing(heavy = false, speed = 1) {
      const f = heavy ? 900 : 1500;
      audio.burst({ length: heavy ? 0.32 : 0.2, type: 'bandpass', freq: f * speed, q: 1.6, gain: heavy ? 0.4 : 0.3, sweep: f * 2.6 * speed });
    },
    /** A kick going out. */
    kick() { audio.burst({ length: 0.16, type: 'bandpass', freq: 500, q: 1.2, gain: 0.25, sweep: 900 }); },
    /** Steel on steel: a bright ring of a few partials, and the scrape. */
    clang(heavy = false) {
      const base = rand(1200, 1500) * (heavy ? 0.8 : 1);
      for (const [r, g] of [[1, 0.2], [2.76, 0.12], [5.4, 0.06]]) audio.tone({ freq: base * r, to: base * r * 0.98, length: heavy ? 0.6 : 0.4, type: 'sine', gain: g });
      audio.burst({ length: 0.08, type: 'highpass', freq: 3200, gain: 0.45 });
    },
    /** A parry: the clang, higher and longer, with a shimmer. */
    parry() {
      s.clang(false);
      audio.jingle([88, 95], { step: 0.05, type: 'triangle', length: 0.5, gain: 0.08 });
    },
    /** A cut landing: a wet slap of noise and a thump under it. */
    hit(heavy = false, robot = false) {
      if (robot) {
        audio.burst({ length: 0.12, type: 'bandpass', freq: 2400, q: 3, gain: 0.45 });
        audio.tone({ freq: rand(300, 360), to: 120, length: 0.18, type: 'square', gain: 0.12 });
      } else {
        audio.burst({ length: heavy ? 0.2 : 0.12, type: 'lowpass', freq: heavy ? 1400 : 2000, gain: heavy ? 0.6 : 0.45, sweep: 300 });
      }
      audio.tone({ freq: heavy ? 90 : 120, to: 40, length: heavy ? 0.28 : 0.16, type: 'sine', gain: heavy ? 0.55 : 0.35 });
    },
    /** A kick landing, or a guard broken. */
    thud() {
      audio.tone({ freq: 95, to: 38, length: 0.24, type: 'sine', gain: 0.55 });
      audio.burst({ length: 0.08, type: 'lowpass', freq: 900, gain: 0.4 });
    },
    /** Someone hitting the floor. */
    fall() {
      audio.tone({ freq: 70, to: 30, length: 0.4, type: 'sine', gain: 0.5 });
      audio.burst({ at: 0.04, length: 0.25, type: 'lowpass', freq: 500, gain: 0.35 });
    },
    /** A footstep out of a dodge. */
    step() { audio.burst({ length: 0.07, type: 'lowpass', freq: 700, gain: 0.18 }); },
    /** The Edge Art let go. */
    art() {
      audio.jingle([62, 69, 74, 81], { step: 0.05, type: 'sawtooth', length: 0.2, gain: 0.06 });
      audio.burst({ length: 0.5, type: 'bandpass', freq: 600, q: 0.8, gain: 0.3, sweep: 4000 });
    },
    /** The Edge meter full. */
    ready() { audio.jingle([76, 83], { step: 0.07, type: 'triangle', length: 0.25, gain: 0.08 }); },
    /** The bell for a round. */
    bell() {
      for (const [r, g] of [[1, 0.22], [2.4, 0.12], [3.9, 0.06], [5.2, 0.04]]) audio.tone({ freq: 620 * r, length: 1.6, type: 'sine', gain: g });
    },
    /** A knockout: the bell twice, and the floor. */
    ko() {
      s.bell();
      audio.tone({ at: 0.25, freq: 620, length: 1.4, type: 'sine', gain: 0.2 });
      audio.tone({ freq: 55, to: 28, length: 0.9, type: 'sine', gain: 0.5 });
    },
    /** A Final Cut's strike: the slow, long one. */
    finalCut() {
      audio.burst({ length: 0.55, type: 'bandpass', freq: 600, q: 1.4, gain: 0.5, sweep: 6000 });
      audio.tone({ at: 0.05, freq: 1800, to: 1700, length: 1.6, type: 'sine', gain: 0.1 });
      audio.tone({ freq: 60, to: 30, length: 1.2, type: 'sine', gain: 0.5 });
    },
    /** The shout of a taunt. */
    taunt() { audio.tone({ freq: rand(180, 220), to: 140, length: 0.4, type: 'sawtooth', gain: 0.07, vibrato: 6 }); },
    // The menus.
    move() { audio.tone({ freq: 880, length: 0.04, type: 'triangle', gain: 0.07 }); },
    select() { audio.jingle([72, 79], { step: 0.06, type: 'triangle', length: 0.12, gain: 0.1 }); },
    back() { audio.jingle([74, 67], { step: 0.06, type: 'triangle', length: 0.12, gain: 0.08 }); },
    buy() { audio.jingle([72, 76, 79, 84], { step: 0.06, type: 'square', length: 0.12, gain: 0.07 }); },
    nope() { audio.tone({ freq: 160, length: 0.2, type: 'square', gain: 0.08 }); },
    win() { audio.jingle([67, 72, 76, 79, 84], { step: 0.12, type: 'square', length: 0.24, gain: 0.08 }); },
    lose() { audio.jingle([67, 63, 60, 55], { step: 0.18, type: 'triangle', length: 0.4, gain: 0.1 }); },
  };
  return s;
}

/** The menus' music. */
export const MENU_MUSIC = Object.freeze({ band: 'music/band.rocknroller-iii', theme: 'spain', tempo: 112 });
