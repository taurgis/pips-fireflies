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
      const more = boardStops({ level, paths: level.flies.map(() => null), at, grid: true }).map((stop) => stop.name);
      assert.equal(new Set(more).size, more.length, `${locale} level ${level.id} with points`);
      assert.ok(!/[{}]|board\./.test(more.at(-1)), `${locale} ${more.at(-1)}`);
    }
    for (const what of ['started', 'done', 'drawn', 'short', 'via', 'first', 'own']) {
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

test('the points to draw by come after the things, on the board and clear of them', (t) => {
  const was = getLocale();
  t.after(() => setLocale(was));
  setLocale('en');
  const [first] = LEVELS;
  const world = ({ fly, lamp, at: spot }) => {
    const [x, y] = spot ?? (fly === undefined ? first.lamps[lamp] : first.flies[fly]).at;
    return { x, y };
  };
  const stops = boardStops({ level: first, paths: [null, null], at: world, grid: true });
  const spots = stops.filter((stop) => stop.kind === 'spot');
  assert.deepEqual(stops.slice(-spots.length), spots);
  assert.equal(spots[0].name, 'Point: column 1, row 1');
  for (const spot of spots) {
    assert.deepEqual([spot.x, spot.y], spot.to);
    assert.ok(Math.abs(spot.x) <= first.w / 2 - 0.45 && Math.abs(spot.y) <= first.h / 2 - 0.45, spot.name);
    for (const thing of [...first.flies, ...first.lamps]) assert.ok(Math.hypot(thing.at[0] - spot.x, thing.at[1] - spot.y) >= 0.7, spot.name);
  }
  assert.ok(spots.length >= 25 && spots.length <= 35, `${spots.length} points`);
});
