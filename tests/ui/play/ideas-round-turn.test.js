/** Pip's words for the old firefly and the numbered lanterns, said at their own moments. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { fly } from '../../../src/core/flight.js';
import { explain } from '../../../src/core/miss.js';
import { lineThrough } from '../../../src/core/path.js';
import { setLocale } from '../../../src/i18n/index.js';
import { helpWords, ideaOf, lessonWords, missWords } from '../../../src/ui/play/coach-words.js';
import { readLine } from '../../../src/ui/play/line.js';
import '../../../src/ui/play/index.js';
import { DRAFTS, EXAMPLES } from '../../core/levels.mjs';

const text = (line, locale = 'nl') => {
  setLocale(locale);
  const said = readLine(line).text;
  assert.ok(!said.includes('{') && !said.startsWith('pip-'), said);
  return said;
};
const none = [null, null, null, null];
const example = (idea) => ({ ...EXAMPLES.find((level) => level.idea === idea), lesson: { idea: idea === 'old firefly' ? 'round' : 'turn' } });

test('the old firefly: wait for it, after Pip\'s try and after the same miss', () => {
  const level = example('old firefly');
  const miss = explain(level, fly(level, [null, lineThrough(level, level.flies[1].at, [level.lamps[0].at])]));
  assert.equal(ideaOf(level), 'round');
  assert.equal(text(lessonWords(level, 'ask')), 'Wacht op de oude vuurvlieg.');
  assert.equal(text(lessonWords(level, 'ask'), 'en'), 'Wait for the old firefly.');
  assert.equal(text(lessonWords(level, 'win')), 'Precies op tijd. Knap!');
  assert.equal(text(missWords(level, miss, none)), 'Wacht op de oude vuurvlieg.');
  assert.equal(text(helpWords(level, { step: 1, lamp: 0 }, miss)), 'Wanneer komt de oude vuurvlieg hier?');
  assert.notEqual(helpWords(level, { step: 1, lamp: 0 }, null).key, 'pip-round.help.when');
});

test('the old firefly: the child was late, or counted on it where it never comes', () => {
  const level = example('old firefly');
  const late = { why: 'late', lamp: 0, first: { fly: 0, color: 'yellow' }, other: { fly: 1, color: 'blue' } };
  assert.equal(text(missWords(level, late, none)), 'De oude vuurvlieg was er al. Korter?');
  const never = { why: 'alone', lamp: 0, other: { fly: 0, color: 'yellow', at: null } };
  assert.equal(text(missWords(level, never, none)), 'De oude vuurvlieg komt hier niet langs.');
  const other = { why: 'alone', lamp: 0, other: { fly: 1, color: 'blue', at: null } };
  assert.equal(missWords(level, other, none).key, 'coach.miss.two');
});

test('in turn: first the lantern with one dot', () => {
  const level = { ...DRAFTS.find((draft) => draft.id === 121), lesson: { idea: 'turn' } };
  const soon = fly(level, [
    lineThrough(level, level.flies[0].at, [[-3, 0], [-1, 1], [3, 0], [-1.5, -1.4]]),
    lineThrough(level, level.flies[1].at, [[3, 0], [-1.5, -1.4]]),
  ]);
  const miss = explain(level, soon);
  assert.equal(miss.why, 'order');
  assert.equal(ideaOf(level), 'turn');
  assert.equal(text(lessonWords(level, 'ask')), 'Eerst de lantaarn met één stip.');
  assert.equal(text(lessonWords(level, 'ask'), 'en'), 'First the lantern with one dot.');
  assert.equal(text(missWords(level, miss, none)), 'Eerst de lantaarn met één stip.');
  assert.equal(text(lessonWords(level, 'win')), 'Netjes op volgorde. Knap!');
  assert.equal(text(helpWords(level, { step: 1, lamp: 1 }, miss)), 'Begin bij de lantaarn met één stip.');
  assert.notEqual(helpWords(level, { step: 1, lamp: 0 }, miss).key, 'pip-turn.help.start');
});

test('in turn: further on in the row it names the lantern that had to be next', () => {
  const level = { flies: [], lamps: [{ needs: [], n: 1 }, { needs: [], n: 2 }, { needs: [], n: 3 }] };
  assert.equal(text(missWords(level, { why: 'order', lamp: 2, before: 1 }, none)), 'Nu eerst de lantaarn met twee stippen.');
});
