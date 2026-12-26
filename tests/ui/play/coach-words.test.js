/** What Pip says: after every kind of miss, with help, and how long a line may be. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { REACH as RULES_REACH } from '../../../src/core/flight.js';
import { setLocale } from '../../../src/i18n/index.js';
import { LEVELS as OPENING } from '../../../src/levels/part-01.js';
import { LEVELS as GLOW } from '../../../src/levels/part-02.js';
import { LEVELS as HEDGEHOG } from '../../../src/levels/part-04.js';
import coachMessages from '../../../src/ui/play/coach-messages.js';
import { detourOf, goesByItself, missing, REACH } from '../../../src/ui/play/coach-lines.js';
import { helpWords, ideaOf, lessonWords, missWords } from '../../../src/ui/play/coach-words.js';
import { IDEAS } from '../../../src/ui/play/ideas/index.js';
import { readLine } from '../../../src/ui/play/line.js';
import '../../../src/ui/play/index.js';

const level = (id) => [...OPENING, ...GLOW, ...HEDGEHOG].find((l) => l.id === id);
const arrival = (fly, s, color) => ({ fly, s, color });
const late = { why: 'late', lamp: 0, first: arrival(0, 3, 'yellow'), s: 3, other: { fly: 1, color: 'blue', at: [0, 0] }, gap: 3 };
const text = (line) => {
  setLocale('nl');
  return readLine(line).text;
};
const none = [null, null, null, null];

test('after a late light: who was there, and who was not', () => {
  assert.equal(text(missWords(level(4), late, none)), 'Geel was er al. Blauw was nog hier.');
});

test('a light that flew circles, only not long enough', () => {
  const circled = { ...late, first: { ...late.first, until: 5 } };
  assert.equal(missWords(level(4), circled, none).key, 'coach.miss.round');
  assert.deepEqual(missWords(level(4), circled, none).colors, { first: 'yellow' });
  assert.equal(missWords(level(4), { ...late, first: { ...late.first, until: 3.2 } }, none).key, 'coach.miss.late', 'a bend is no circle');
});

test('a lantern that still waits for a light, with all lines there', () => {
  const six = level(6);
  const lines = six.plan.map((points, i) => [six.flies[i].at, ...points]);
  assert.equal(missing(six, lines), null);
  assert.equal(missing(six, [lines[0].slice(0, 2), lines[1], lines[2]]), 0);
  assert.equal(missing(six, [lines[0], lines[1], [six.flies[2].at, [-3, 0]]]), 2);
});

test('a colour that never came: the lantern wants two, or three', () => {
  const alone = { why: 'alone', lamp: 0, s: 2, other: { fly: 1, color: 'red', at: null } };
  assert.equal(text(missWords(level(4), alone, none)), 'Hier kwam geen Rood. De lantaarn wil er twee.');
  const three = { ...level(4), lamps: [{ at: [0, 0], needs: ['yellow', 'blue', 'red'] }] };
  assert.equal(text(missWords(three, alone, none)), 'Hier kwam geen Rood. De lantaarn wil er drie.');
});

test('a light that ran out', () => {
  const spent = { why: 'alone', lamp: 0, s: 2, other: { fly: 0, color: 'yellow', at: null, spent: true } };
  assert.equal(text(missWords(level(11), spent, none)), 'Het licht van Geel was op.');
  assert.equal(text(helpWords(level(11), { step: 1, lamp: 0 }, spent)), 'Teken Geel een kortere weg.');
  assert.equal(text(lessonWords(level(11), 'ask')), 'Teken Geel een kortere weg.');
});

test('the hedgehog woke, and Pip says around', () => {
  const wake = { why: 'wake', s: 2, nest: 0, flies: [0, 1] };
  const hedgehog = level(31);
  assert.equal(text(missWords(hedgehog, wake, none)), 'Oei, twee lichtjes zijn te fel! De egel is wakker.');
  assert.equal(text(helpWords(hedgehog, { step: 1, lamp: 0 }, wake)), 'Laat Geel om de egel vliegen.');
  assert.equal(text(lessonWords(hedgehog, 'ask')), 'Laat Geel om de egel vliegen.');
  assert.equal(text(lessonWords(hedgehog, 'win')), 'Hij slaapt nog. Knap!');
});

test('the flower: the colour it gives', () => {
  const flower = {
    id: 141, place: 'roofs', flowers: [{ at: [0, 0], color: 'red' }], lamps: [{ at: [0, -3], needs: ['yellow', 'red'] }],
    flies: [{ at: [-3, 3], color: 'yellow' }, { at: [3, 3], color: 'blue' }],
    lesson: { idea: 'flower', demo: { lines: [[[0, -3]], [[0, -3]]], redo: 1 } },
  };
  const miss = { why: 'alone', lamp: 0, s: 2, other: { fly: 1, color: 'red', at: null } };
  assert.equal(text(helpWords(flower, { step: 1, lamp: 0 }, miss)), 'Vlieg Blauw over de bloem.');
  assert.equal(text(lessonWords(flower, 'ask')), 'Vlieg Blauw over de bloem.');
  assert.equal(text(lessonWords(flower, 'win')), 'Blauw werd rood!');
});

test('the other two kinds of miss still get words', () => {
  assert.equal(missWords(level(4), { why: 'abed', other: { fly: 0, color: 'red' } }, none).key, 'coach.miss.abed');
  assert.equal(missWords(level(4), { ...late, why: 'order' }, none).key, 'coach.miss.order');
});

test('where the order is the answer, a long way round is said first', () => {
  const seven = level(7);
  const [from] = seven.flies.map((f) => f.at);
  const squiggle = [from, [3.5, 4.5], [-3.5, -4.5], [3.5, -4.5], [-2.3, 3.1]];
  assert.equal(detourOf(seven, [squiggle]), 0);
  assert.equal(detourOf(seven, [[from, ...seven.plan[0]]]), null);
  assert.equal(text(missWords(seven, late, [squiggle])), 'Geel maakt een grote omweg. Kan het korter?');
  // in levels 3 and 4 the longer way is the answer
  assert.equal(missWords(level(4), late, [[level(4).flies[0].at, [3.5, -4], [-3.5, 4]]]).key, 'coach.miss.late');
});

test('the words of each step of help', () => {
  assert.equal(text(helpWords(level(4), { step: 1, lamp: 0 }, late)), 'Geel is te vroeg. Teken een figuurtje!');
  assert.equal(text(helpWords(level(4), { step: 1, lamp: 0 }, null)), 'Begin eens bij deze lantaarn.');
  assert.equal(text(helpWords(level(7), { step: 1, lamp: 0 }, late)), 'Deze lantaarn kan als eerste aan.');
  assert.equal(text(helpWords(level(6), { step: 2, fly: 0, path: [] }, late)), 'Teken Geel maar over mijn lijn.');
  assert.equal(text(helpWords(level(6), { step: 3, paths: [] }, late)), 'Zo kan het. Druk op Start!');
  // a game that gives only the number
  assert.equal(text(helpWords(level(6), 2, late)), 'Teken maar over mijn lijn.');
});

test('the save counts per idea, also on a level without a lesson', () => {
  assert.deepEqual(OPENING.map(ideaOf), ['draw', 'start', 'together', 'together', 'on', 'on', 'order', 'on', 'order', 'party']);
  assert.equal(ideaOf(level(12)), 'glow');
  assert.equal(ideaOf({ ...level(6), lesson: undefined, light: undefined }), 'order');
});

test('level 1 flies by itself once every line comes to a lantern', () => {
  const one = level(1);
  const given = [one.flies[1].at, [0, -1.2]];
  assert.equal(goesByItself(one, [null, given]), false);
  assert.equal(goesByItself(one, [[one.flies[0].at, [-2.6, 0]], given]), false, 'it can still be taken further');
  assert.equal(goesByItself(one, [[one.flies[0].at, [0, -1.2]], given]), true);
  assert.equal(goesByItself(level(2), [given, given]), false);
  assert.equal(REACH, RULES_REACH);
});

/** Every text of a messages object, with its path. */
const each = (node, path = []) => Object.entries(node).flatMap(([key, value]) => (
  typeof value === 'string' ? [{ path: [...path, key], value }] : each(value, [...path, key])));
const all = [{ name: 'coach', messages: coachMessages }, ...IDEAS];
/** What is said after a miss may be longer. */
const AFTER_MISS = ['ask', 'miss', 'help', 'woke', 'around', 'spent', 'shorter', 'over'];

test('at most six words, after a miss twelve, in Dutch and English', () => {
  for (const { name, messages } of all) {
    assert.deepEqual(each(messages.en).map((t) => t.path.join('.')), each(messages.nl).map((t) => t.path.join('.')), name);
    for (const locale of ['nl', 'en']) {
      for (const { path, value } of each(messages[locale])) {
        const most = path.some((part) => AFTER_MISS.includes(part)) ? 12 : 6;
        const words = value.split(/\s+/).length;
        assert.ok(words <= most, `${name} ${locale} ${path.join('.')}: ${words} words`);
      }
    }
  }
});

test('nothing about the hedgehog says together', () => {
  for (const { messages } of all) {
    for (const { value } of [...each(messages.nl), ...each(messages.en)]) {
      assert.ok(!(/egel|hedgehog/i.test(value) && /samen|together/i.test(value)), value);
    }
  }
});

test('every line a level of part 1 names is there', () => {
  for (const one of OPENING) {
    for (const moment of ['say', 'ask', 'win']) {
      const line = lessonWords(one, moment);
      if (line) assert.notEqual(text(line), line.key, `level ${one.id} ${moment}`);
    }
  }
});
