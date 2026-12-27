/** What the buttons over the board are called, on every level and in every language. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { getLocale, LOCALE_IDS, setLocale } from '../../../src/i18n/index.js';
import { LEVELS } from '../../../src/levels/index.js';
import { boardStops, happened } from '../../../src/ui/play/board-names.js';

const at = () => ({ x: 1, y: 2 });
const names = (level, paths = level.flies.map(() => null)) => boardStops({ level, paths, at }).map((stop) => stop.name);

test('every light, lantern, flower and nest has one button', () => {
  for (const level of LEVELS) {
    const stops = boardStops({ level, paths: level.flies.map(() => null), at });
    const things = level.flies.length + level.lamps.length + (level.flowers?.length ?? 0) + (level.sleepers?.length ?? 0);
    assert.equal(stops.length, things, `level ${level.id}`);
    assert.equal(new Set(stops.map((stop) => stop.id)).size, things, `level ${level.id}`);
  }
});

test('no two buttons of a level are called alike, and every name is filled in', (t) => {
  const was = getLocale();
  t.after(() => setLocale(was));
  for (const locale of LOCALE_IDS) {
    setLocale(locale);
    for (const level of LEVELS) {
      const all = names(level);
      assert.equal(new Set(all).size, all.length, `${locale} level ${level.id}: ${all.join(' | ')}`);
      for (const name of all) assert.ok(!/[{}]|board\./.test(name), `${locale} level ${level.id}: ${name}`);
    }
    for (const what of ['started', 'drawn', 'short', 'via', 'first', 'own']) {
      assert.ok(!/[{}]|board\./.test(happened(what, LEVELS[0], what === 'first' ? undefined : 0)), `${locale} ${what}`);
    }
  }
});

test('a name says where a thing is, what it is and how its line stands', (t) => {
  const was = getLocale();
  t.after(() => setLocale(was));
  setLocale('en');
  const [first] = LEVELS;
  assert.deepEqual(names(first), [
    'Middle: lantern for yellow light, blue light',
    'Lower left: yellow light, no line yet',
    'Lower right: blue light, line already there',
  ]);
  assert.ok(names(first, [[[0, 0]], null])[1].endsWith('line drawn'));
});
