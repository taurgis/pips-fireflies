/** Pip's words for the mirror and for three colours, said at their own moments. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../../src/core/flight.js';
import { explain } from '../../../src/core/miss.js';
import { lineThrough } from '../../../src/core/path.js';
import { setLocale } from '../../../src/i18n/index.js';
import { LEVELS as MIRROR } from '../../../src/levels/part-08.js';
import { LEVELS as THREE } from '../../../src/levels/part-09.js';
import { helpWords, ideaOf, lessonWords, missWords } from '../../../src/ui/play/coach-words.js';
import { readLine } from '../../../src/ui/play/line.js';
import '../../../src/ui/play/index.js';

const text = (line, locale = 'nl') => {
  setLocale(locale);
  const said = readLine(line).text;
  assert.ok(!said.includes('{') && !said.startsWith('pip-'), said);
  return said;
};
const none = [null, null, null, null];
/** The miss of Pip's try on a level. */
const tried = (level) => explain(level, fly(level, level.flies.map((light, i) => {
  const points = level.lesson.demo.lines[i];
  return points.length ? lineThrough(level, light.at, points) : null;
})));

test('level 71: Pip says where to look, after his try and after the same miss', () => {
  const level = MIRROR[0];
  const miss = tried(level);
  assert.equal(ideaOf(level), 'mirror');
  assert.equal(text(lessonWords(level, 'ask')), 'Kijk waar de ander vliegt.');
  assert.equal(text(missWords(level, miss, none)), 'Kijk waar de ander vliegt.');
  assert.equal(text(missWords(level, miss, none), 'en'), 'Watch where the other one flies.');
  assert.equal(text(lessonWords(level, 'win')), 'Knap gespiegeld!');
  assert.equal(text(helpWords(level, { step: 1, lamp: 0 }, miss)), 'Waar vliegt de ander dan?');
});

test('a late light that the child draws gets the common words', () => {
  const level = MIRROR[1];
  const late = { why: 'late', lamp: 1, first: { fly: 0, color: 'yellow' }, other: { fly: 2, color: 'blue' } };
  assert.equal(missWords(level, late, none).key, 'coach.miss.late');
});

test('level 81: Pip says that this lantern wants three', () => {
  const level = THREE[0];
  const miss = tried(level);
  assert.equal(ideaOf(level), 'three');
  assert.equal(text(lessonWords(level, 'ask')), 'Deze lantaarn wil er drie.');
  assert.equal(text(missWords(level, miss, none)), 'Geel was nog hier. Alle drie samen!');
  assert.equal(text(missWords(level, miss, none), 'en'), 'Yellow was still here. All three together!');
  assert.equal(text(lessonWords(level, 'win')), 'Alle drie samen. Knap!');
  assert.equal(text(helpWords(level, { step: 1, lamp: 0 }, miss)), 'Welke drie horen bij deze lantaarn?');
  const alone = { why: 'alone', lamp: 0, other: { fly: 2, color: 'yellow', at: null } };
  assert.equal(text(missWords(level, alone, none)), 'Hier kwam geen Geel. De lantaarn wil er drie.');
});
