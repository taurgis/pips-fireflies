/** Pip's words for two of one colour and the sleepyhead, said at their own moments. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../../src/core/flight.js';
import { explain } from '../../../src/core/miss.js';
import { lineThrough } from '../../../src/core/path.js';
import { setLocale } from '../../../src/i18n/index.js';
import { LEVELS } from '../../../src/levels/part-03.js';
import { helpWords, ideaOf, lessonWords, missWords } from '../../../src/ui/play/coach-words.js';
import { readLine } from '../../../src/ui/play/line.js';
import '../../../src/ui/play/index.js';
import { EXAMPLES } from '../../core/levels.mjs';

const text = (line, locale = 'nl') => {
  setLocale(locale);
  const said = readLine(line).text;
  assert.ok(!said.includes('{') && !said.startsWith('pip-'), said);
  return said;
};
const none = [null, null, null, null];

test('level 21: Pip says twice Yellow, after his try and after the same miss', () => {
  const level = LEVELS[0];
  const lines = level.lesson.demo.lines.map((points, i) => lineThrough(level, level.flies[i].at, points));
  const miss = explain(level, fly(level, lines));
  assert.equal(ideaOf(level), 'twins');
  assert.equal(text(lessonWords(level, 'ask')), 'Twee sterren. Dus twee keer Geel.');
  assert.equal(text(missWords(level, miss, none)), 'Twee sterren. Dus twee keer Geel.');
  assert.equal(text(missWords(level, miss, none), 'en'), 'Two stars. So Yellow twice.');
  assert.equal(text(lessonWords(level, 'win')), 'Twee keer Geel. Knap!');
  assert.equal(text(helpWords(level, { step: 1, lamp: 0 }, miss)), 'Welk lichtje kan hier nog bij?');
});

test('two of one colour names the shape of its colour, and only speaks about its own lantern', () => {
  const level = { flies: [{ color: 'blue' }, { color: 'blue' }, { color: 'red' }], lamps: [{ needs: ['blue', 'blue'] }, { needs: ['blue', 'red'] }] };
  const alone = (lamp, color) => ({ why: 'alone', lamp, other: { fly: 1, color, at: null } });
  assert.equal(text(missWords(level, alone(0, 'blue'), none)), 'Twee druppels. Dus twee keer Blauw.');
  assert.equal(missWords(level, alone(1, 'red'), none).key, 'coach.miss.two');
  const late = { why: 'late', lamp: 0, first: { fly: 0, color: 'blue' }, other: { fly: 1, color: 'blue' } };
  assert.equal(text(missWords(level, late, none)), 'De een was er al. De ander nog niet.');
});

test('the sleepyhead: past its bed, after Pip\'s try and when it was forgotten', () => {
  const example = EXAMPLES.find((candidate) => candidate.idea === 'sleepyhead');
  const level = { ...example, lesson: { idea: 'sleepyhead' } };
  const miss = explain(level, fly(level, [null, lineThrough(level, level.flies[1].at, [[1.5, 2.8]])]));
  assert.equal(text(lessonWords(level, 'ask')), 'Vlieg langs het bedje.');
  assert.equal(text(lessonWords(level, 'win')), 'Goedemorgen, slaapkop!');
  assert.equal(text(missWords(level, miss, none)), 'Hij slaapt nog. Vlieg langs zijn bedje.');
  assert.equal(text(helpWords(level, { step: 1, lamp: 0, bed: 0 }, miss)), 'Wie vliegt langs het bedje?');
  assert.notEqual(helpWords(level, { step: 1, lamp: 0 }, miss).key, 'pip-sleepyhead.help.who');
});
