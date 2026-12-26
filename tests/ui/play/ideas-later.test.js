/** Pip's words for lines that may not cross and for ticklish lights. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCALE_IDS, setLocale } from '../../../src/i18n/index.js';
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
const level = (idea, flies) => ({ flies, lamps: [{ at: [0, 0], needs: ['yellow', 'blue'] }], [idea === 'apart' ? 'apart' : 'ticklish']: true, lesson: { idea } });
const yellow = { at: [-3, 0], color: 'yellow' };
const blue = { at: [3, 0], color: 'blue' };
const bump = { why: 'bump', flies: [0, 1], at: [0, 0] };

test('fences: around it, and whose it is', () => {
  const fences = level('apart', [yellow, blue]);
  assert.equal(ideaOf(fences), 'apart');
  assert.equal(text(lessonWords(fences, 'ask')), 'Over een hekje kan niet. Vlieg met Geel eromheen.');
  assert.equal(text(lessonWords(fences, 'win'), 'en'), 'All the way around. Lovely!');
  assert.equal(text({ key: 'pip-apart.fence', colors: { other: 'blue' } }), 'Vlieg om het hekje van Blauw.');
});

test('a bump between two the child draws names both', () => {
  const tickly = level('ticklish', [yellow, blue]);
  assert.equal(ideaOf(tickly), 'ticklish');
  assert.equal(text(missWords(tickly, bump, none)), 'Hihi, dat kietelt! Teken Geel of Blauw opnieuw.');
  assert.equal(text(missWords(tickly, bump, none), 'en'), 'Hee hee, that tickles! Draw Yellow or Blue again.');
  assert.equal(text(helpWords(tickly, { step: 1, lamp: 0 }, bump)), 'Geef Geel een andere weg, of een langere.');
});

test('a light the child cannot draw is not named', () => {
  const given = level('ticklish', [yellow, { ...blue, given: [[0, 0]] }]);
  assert.equal(text(missWords(given, bump, none)), 'Hihi, dat kietelt! Teken Geel opnieuw.');
  const old = level('ticklish', [{ ...yellow, route: [[-3, 0], [0, 0]] }, blue]);
  assert.equal(text(missWords(old, bump, none)), 'Hihi, dat kietelt! Teken Blauw opnieuw.');
});

test('a reflection goes by its friend', () => {
  const mirrored = level('ticklish', [yellow, { ...blue, mirrors: 0 }]);
  assert.equal(text(missWords(mirrored, bump, none)), 'Hihi, dat kietelt! Teken Geel opnieuw.');
});

test('when neither of the two can change, another light is asked', () => {
  const stuck = level('ticklish', [{ ...yellow, given: [[0, 0]] }, { ...blue, route: [[3, 0], [0, 0]] }, { at: [0, 3], color: 'red' }]);
  assert.equal(text(missWords(stuck, bump, none)), 'Ze kietelen elkaar! Geef Rood een andere weg.');
});

test('both ideas speak every language', () => {
  const tickly = level('ticklish', [yellow, blue]);
  const fences = level('apart', [yellow, blue]);
  for (const id of LOCALE_IDS) {
    for (const line of [lessonWords(fences, 'ask'), lessonWords(fences, 'win'), { key: 'pip-apart.fence', colors: { other: 'blue' } },
      lessonWords(tickly, 'ask'), lessonWords(tickly, 'win'), missWords(tickly, bump, none), helpWords(tickly, { step: 1, lamp: 0 }, bump)]) {
      text(line, id);
    }
  }
});
