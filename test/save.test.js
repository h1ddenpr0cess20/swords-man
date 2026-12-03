import test from 'node:test';
import assert from 'node:assert/strict';
import { freshSave, checkSave, buy } from '../src/save.js';
import { BLADES } from '../src/blades.js';

test('a fresh save starts with the plain sword, the free finishes and the bow, and no steel', () => {
  const s = freshSave();
  assert.equal(s.steel, 0);
  assert.deepEqual(s.owned.blades, ['plain']);
  assert.ok(s.owned.finishes.includes('steel') && s.owned.finishes.includes('iron'));
  assert.deepEqual(s.owned.cuts, ['bow']);
  assert.equal(s.loadout.blade, 'plain');
});

test('a missing or broken save comes back as a fresh one', () => {
  for (const raw of [null, undefined, 42, 'nope', []]) assert.deepEqual(checkSave(raw), freshSave());
});

test('a save is checked on the way in: nothing unknown, nothing unowned in the loadout, settings in range', () => {
  const s = checkSave({
    steel: -50,
    owned: { blades: ['plain', 'krystal', 'lightsaber'], finishes: ['gold', 'unobtainium'], cuts: 'all' },
    loadout: { blade: 'egg', finish: { blade: 'gold', hilt: 'platinum' }, cut: 'iaido' },
    settings: { difficulty: 'nightmare', rounds: 9, time: 17, music: 4, sfx: -1, detail: 0.2, shake: 'yes' },
    record: { wins: 3, losses: 'many' },
  });
  assert.equal(s.steel, 0);
  assert.deepEqual(s.owned.blades, ['plain', 'krystal']);
  assert.ok(s.owned.finishes.includes('gold') && !s.owned.finishes.includes('unobtainium'));
  assert.deepEqual(s.owned.cuts, ['bow']);
  assert.equal(s.loadout.blade, 'plain', 'the egg sword is not owned');
  assert.equal(s.loadout.finish.blade, 'gold');
  assert.equal(s.loadout.finish.hilt, 'iron', 'platinum is not owned');
  assert.equal(s.loadout.cut, 'bow');
  assert.equal(s.settings.difficulty, 'normal');
  assert.equal(s.settings.rounds, 3);
  assert.equal(s.settings.time, 60);
  assert.equal(s.settings.music, 1);
  assert.equal(s.settings.sfx, 0);
  assert.equal(s.settings.detail, 0.7);
  assert.equal(s.settings.shake, true);
  assert.deepEqual(s.record, { wins: 3, losses: 0, cuts: 0 });
});

test('buying takes the steel once and only if there is enough', () => {
  const s = freshSave();
  const krystal = BLADES.find((b) => b.id === 'krystal');
  assert.equal(buy(s, 'blades', 'krystal', krystal.cost), false);
  assert.equal(s.steel, 0);
  s.steel = krystal.cost + 10;
  assert.equal(buy(s, 'blades', 'krystal', krystal.cost), true);
  assert.equal(s.steel, 10);
  assert.ok(s.owned.blades.includes('krystal'));
  assert.equal(buy(s, 'blades', 'krystal', krystal.cost), true, 'already owned');
  assert.equal(s.steel, 10, 'not charged twice');
});

test('Arcade clears are counted, and an older save counts at least one for each fighter who cleared it', () => {
  assert.equal(freshSave().clears, 0);
  assert.equal(checkSave({ cleared: ['kaito', 'valka'] }).clears, 2);
  assert.equal(checkSave({ cleared: ['kaito'], clears: 5 }).clears, 5);
  assert.equal(checkSave({ clears: 'lots' }).clears, 0);
});
