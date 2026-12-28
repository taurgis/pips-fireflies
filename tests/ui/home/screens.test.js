/** The start screen, the night map and the jars (docs/plan.md, H1). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATS } from '../../../src/core/feats.js';
import { setLocale } from '../../../src/i18n/index.js';
import jars from '../../../src/ui/base/messages-jar.js';
import messages from '../../../src/ui/home/messages.js';
import { levels, open, upTo } from './harness.js';

setLocale('nl');

const SOLVED = { nothing: [], half: upTo(20), everything: upTo(40) };
const JARS = { nothing: [], half: FEATS.slice(0, 4), everything: [...FEATS] };
const starts = (at, prefix) => at.keys().filter((key) => key.startsWith(prefix));

for (const [solvedName, solved] of Object.entries(SOLVED)) {
  for (const [jarName, feats] of Object.entries(JARS)) {
    test(`${solvedName} solved, ${jarName} earned: start, map and jars`, () => {
      const at = open({ solved, feats });
      at.home.open('start');
      for (const key of ['play', 'map', 'jars', 'language', 'sound', 'settings']) assert.ok(at.find(key), key);
      assert.equal(at.find('update'), null);
      const [, , beside] = at.drawn.at(-1);
      assert.equal(beside.length, Math.min(3, feats.length));
      assert.ok(beside.every((key) => feats.includes(key)));

      at.tap('map');
      const reached = solvedName === 'nothing' ? [1] : solvedName === 'half' ? [1, 2, 3] : [1, 2, 3, 4];
      assert.deepEqual(starts(at, 'part-').sort(), reached.map((part) => `part-${part}`));
      at.tap('back');

      at.tap('jars');
      assert.deepEqual(starts(at, 'jar-'), feats.map((key) => `jar-${key}`));
    });
  }
}

test('one tap leads from the start to the next level', () => {
  for (const [solved, next] of [[SOLVED.nothing, 1], [SOLVED.half, 21]]) {
    const at = open({ solved });
    at.home.open('start');
    assert.equal(document.activeElement, at.find('play'));
    at.tap('play');
    assert.deepEqual(at.called('play'), [['play', next]]);
  }
});

test('with everything solved, Play starts the night again at level 1', () => {
  const at = open({ solved: SOLVED.everything });
  at.home.open('start');
  at.tap('play');
  assert.deepEqual(at.called('play'), [['play', 1]]);
});

test('the sound button asks until it is answered, and says hello when switched on', () => {
  const at = open({ soundChosen: false, muted: true });
  at.home.open('start');
  assert.ok(at.words(at.find('sound')).includes(messages.nl.askSound));
  at.tap('sound');
  assert.deepEqual(at.called('sound'), [['sound', false]]);
  assert.equal(at.called('sfx').length, 1);
  assert.equal(at.find('sound').getAttribute('aria-pressed'), 'true');
  at.tap('sound');
  assert.deepEqual(at.called('sound').at(-1), ['sound', true]);
  assert.equal(at.called('sfx').length, 1, 'switching it off makes no sound');
});

test('the top row and the update button call the game', () => {
  const at = open({ updateReady: true });
  at.home.open('start');
  for (const key of ['language', 'settings', 'update']) at.tap(key);
  assert.deepEqual(at.calls.map(([name]) => name), ['language', 'settings', 'update']);
});

test('the back button of the device leads from the map and the jars to the start', () => {
  for (const name of ['map', 'jars']) {
    const at = open({ solved: SOLVED.half });
    at.home.open('start');
    assert.equal(at.layers.length, 0);
    at.tap(name);
    assert.deepEqual(at.layers.map((layer) => layer.kind), [name]);
    at.deviceBack();
    assert.ok(at.find('play'));
    assert.equal(at.layers.length, 0);
    assert.equal(document.activeElement, at.find(name), 'the focus returns to what led there');
  }
});

test('from the levels of a part, back goes to the road first', () => {
  for (const goBack of [(at) => at.deviceBack(), (at) => at.tap('back')]) {
    const at = open({ solved: SOLVED.half });
    at.home.open('map');
    at.tap('part-2');
    assert.deepEqual(at.layers.map((layer) => layer.kind), ['map', 'part']);
    goBack(at);
    assert.ok(at.find('part-2'));
    assert.deepEqual(at.layers.map((layer) => layer.kind), ['map']);
    goBack(at);
    assert.ok(at.find('play'));
    assert.equal(at.layers.length, 0);
  }
});

test('closing the screens leaves nothing on the back button', () => {
  const at = open();
  at.home.open('map');
  at.tap('part-1');
  at.home.close();
  assert.equal(at.layers.length, 0);
  assert.equal(at.root.children.length, 0);
});

test('a part shows only what can be played, and a tap plays it', () => {
  const at = open({ solved: [1, 2, 3, 4] });
  at.home.open('map');
  at.tap('part-1');
  assert.deepEqual(starts(at, 'level-'), ['level-1', 'level-2', 'level-3', 'level-4', 'level-5', 'level-6']);
  at.tap('level-6');
  assert.deepEqual(at.called('play'), [['play', 6]]);
});

test('nothing shows what is missing: no lock, no count, no empty place', () => {
  const at = open({ solved: upTo(12), feats: ['first'], levels: levels(200) });
  const shown = () => [
    ...at.words(),
    ...at.all().map((node) => node.getAttribute('aria-label')).filter(Boolean),
  ];
  at.home.open('map');
  assert.deepEqual(starts(at, 'part-').sort(), ['part-1', 'part-2']);
  for (const words of shown()) assert.doesNotMatch(words, /200|21–30|slot|nog |vergrendeld/i);
  at.home.open('jars');
  assert.deepEqual(starts(at, 'jar-'), ['jar-first']);
  assert.equal(at.byClass('home-stand').length, 1);
});

test('the road is lit up to the last finished part and no further', () => {
  const at = open({ solved: upTo(20) });
  at.home.open('map');
  const lit = at.byClass('home-path').map((path) => path.classList.contains('is-lit'));
  // The piece that comes in from below, then two pieces a row, the last row only up to its lantern.
  assert.deepEqual(lit, [true, true, true, true, true, true, false, false]);
});

test('a jar says what it was for, and a tap on the words reads them', () => {
  const at = open({ feats: ['first', 'again'] });
  at.home.open('jars');
  at.tap('jar-again');
  assert.deepEqual(at.drawn.at(-1), ['dance', 'again']);
  assert.deepEqual(at.called('sfx'), [['sfx', 'jar']]);
  assert.ok(at.words().includes(jars.nl.for.again));
  at.tap('read-aloud');
  assert.deepEqual(at.called('read'), [['read', jars.nl.for.again]]);
});

test('the jar earned last hops when the shelf opens', () => {
  const at = open({ feats: ['first', 'again'], newest: { feat: 'again' } });
  at.home.open('jars');
  assert.deepEqual(at.drawn.filter(([what]) => what === 'dance'), [['dance', 'again']]);
});

test('with no jar yet, Pip sits there with a line about jars', () => {
  const at = open();
  at.home.open('jars');
  assert.equal(at.byClass('home-jar').length, 0);
  assert.equal(at.drawn.at(-1)[0], 'showPip');
  assert.ok(at.words().includes(messages.nl.noJars));
});

test('a tap on Pip makes him jump', () => {
  const at = open();
  at.home.open('start');
  at.byClass('home-stage')[0].click();
  assert.deepEqual(at.drawn.at(-1), ['dance', undefined]);
  assert.deepEqual(at.called('sfx'), [['sfx', 'pick']]);
});

test('the game hears once that the figures are in', () => {
  const at = open();
  at.home.open('start');
  at.frame(100);
  assert.equal(at.called('settled').length, 0);
  at.view.settled = true;
  at.frame(200);
  at.frame(300);
  at.home.open('jars');
  at.frame(400);
  assert.equal(at.called('settled').length, 1);
});

test('on the map, and without a second canvas, nothing is waited for', () => {
  const onMap = open();
  onMap.home.open('map');
  assert.equal(onMap.called('settled').length, 1);
  const bare = open({ feats: ['first'] }, { noStage: true });
  const { warn } = console;
  console.warn = () => {};
  try {
    bare.home.open('start');
  } finally {
    console.warn = warn;
  }
  assert.equal(bare.called('settled').length, 1);
  bare.tap('jars');
  bare.tap('jar-first');
  assert.ok(bare.words().includes(jars.nl.for.first));
});

test('every jar has its words, in both languages', () => {
  for (const locale of ['nl', 'en']) assert.deepEqual(Object.keys(jars[locale].for).sort(), [...FEATS].sort(), locale);
  assert.deepEqual(Object.keys(messages.nl).sort(), Object.keys(messages.en).sort());
});

test('a stop on the map is named with the numbers one sees first', () => {
  const at = open({ solved: upTo(12) });
  at.home.open('map');
  for (const stop of at.byClass('home-stop')) {
    const seen = [...stop.walk()].find((node) => node.classList.contains('home-range')).textContent;
    assert.match(seen, /^\d+–\d+$/);
    assert.ok(stop.getAttribute('aria-label').startsWith(`${seen}, `), stop.getAttribute('aria-label'));
  }
  assert.ok(at.byClass('home-stop').length > 0);
});

