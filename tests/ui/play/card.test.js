/** The card after a level, the tired card and the calm end of a part. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { level, open, result } from './harness.js';

/** A screen whose level is solved. */
function solved(extra = {}, { id = 7, read = false, coach } = {}) {
  const at = open({ read, coach });
  at.ui.start(level(id), false, false);
  at.ui.pipAt({ x: 40, y: 500 });
  at.ui.solved(result(extra));
  const card = at.byClass('play-card');
  return { ...at, card, texts: () => [...card.walk()].map((node) => node.textContent).filter(Boolean) };
}

const keys = (node) => [...node.walk()].map((child) => child.getAttribute('data-key')).filter(Boolean);
const focused = (at) => at.browser.document.activeElement;

test('an ordinary level: one large Next and a small Again, nothing else', () => {
  const at = solved();
  assert.deepEqual(keys(at.card), ['again', 'next']);
  assert.ok(at.find('next').className.includes('btn--primary'));
  assert.ok(!at.find('again').className.includes('btn--primary'));
  assert.equal(focused(at), at.find('next'), 'Next works from the first frame');
  assert.equal(at.ui.covers(), null, 'it stands beside the board');
  at.find('next').click();
  at.find('again').click();
  assert.equal(at.called('next').length, 1);
  assert.equal(at.called('again').length, 1);
});

test('the buttons, the bubble and the sign make way for the card', () => {
  const at = solved();
  assert.equal(at.byClass('play-bottom').hidden, true);
  assert.equal(at.find('bubble').hidden, true);
  assert.equal(at.find('help').hidden, true);
  assert.ok(at.find('home'), 'Home stays');
  at.ui.sync({ drawn: 1, total: 2, ready: false, canUndo: true });
  assert.equal(at.byClass('play-card'), null, 'a change means the level is played again');
  assert.equal(at.byClass('play-bottom').hidden, false);
});

test('the heading says the secret in part 1, and cheers after it', () => {
  assert.ok(solved({}, { id: 10 }).texts().includes('Together!'));
  assert.ok(solved({}, { id: 11 }).texts().includes('Hooray!'));
});

test('the coach gives the heading and Pip’s line, read aloud by a tap', () => {
  const coach = () => ({
    start() {}, sync() {}, drawing() {}, flying() {}, hold() {}, stop() {}, update: () => false,
    solved: () => ({ title: 'play.hooray', line: { key: 'play.partDone' } }), line: null, pulse: null,
  });
  const at = solved({}, { coach, read: true });
  assert.ok(at.texts().includes('This part of the night glows!'));
  at.find('read-aloud').click();
  assert.deepEqual(at.called('read'), [['This part of the night glows!']]);
  assert.deepEqual(at.called('say'), [['This part of the night glows!', 'cheer']]);
});

test('the other open level is a small second way', () => {
  const at = solved({ other: 9 });
  assert.deepEqual(keys(at.card), ['again', 'next', 'other']);
  assert.ok(at.texts().includes('Level 9'));
  at.find('other').click();
  assert.equal(at.called('other').length, 1);
});

test('after the last level the way is the night map', () => {
  const at = solved({ last: true, other: 9 });
  assert.deepEqual(keys(at.card), ['again', 'next']);
  assert.ok(at.texts().includes('The whole night is glowing!'));
  assert.ok(at.texts().includes('Night map'));
  at.find('next').click();
  assert.equal(at.called('map').length, 1);
  assert.equal(at.called('next').length, 0);
});

test('a break is a nudge: its words, and Next and Again as always', () => {
  const at = solved({ rest: 'break' });
  assert.ok(at.texts().includes('Stretch and drink some water!'));
  assert.deepEqual(keys(at.card), ['again', 'next']);
});

test('a used-up day: Pip is tired, the way home, and more time behind the sum', () => {
  const at = solved({ rest: 'limit', other: 9 });
  assert.ok(at.texts().includes('Pip is tired. Rest now.'));
  assert.deepEqual(keys(at.card), ['home', 'more-time']);
  assert.deepEqual(at.called('say'), [['Pip is tired. Rest now.', 'tired']]);
  at.card.children.at(-1).click();
  const [[granted]] = at.called('moreTime');
  assert.equal(at.find('next'), null, 'no answer yet, so nothing changed');
  granted();
  assert.deepEqual(keys(at.card), ['again', 'next', 'other']);
  assert.ok(at.texts().includes('Added 15 minutes. Have fun!'));
  assert.ok(!at.card.classList.contains('play-card--rest'), 'an ordinary card again');
  assert.equal(focused(at), at.find('next'));
});

test('the end of a part: two ways as large and as quiet as each other', () => {
  const at = solved({ earned: { part: 1 } }, { id: 10 });
  assert.deepEqual(keys(at.card), ['enough', 'next']);
  assert.equal(at.find('enough').className, at.find('next').className);
  assert.ok(!at.find('next').className.includes('primary'));
  assert.ok(at.texts().includes('This part of the night glows!'));
  assert.ok(at.texts().includes('On through the night'));
  assert.equal(focused(at), at.card, 'the card takes the focus, not a button');
  assert.equal(at.card.getAttribute('tabindex'), '-1');
  at.find('enough').click();
  at.find('next').click();
  assert.equal(at.called('home').length, 1);
  assert.equal(at.called('next').length, 1);
});

test('the end of a part takes room from the board, from below or from the side', () => {
  const at = solved({ earned: { part: 2 } });
  const screen = at.byClass('play');
  Object.assign(screen, { clientWidth: 375, clientHeight: 667 });
  Object.assign(at.card, { offsetTop: 480, offsetLeft: 10, offsetWidth: 355 });
  assert.deepEqual(at.ui.covers(), { bottom: 187 });
  Object.assign(screen, { clientWidth: 667, clientHeight: 375 });
  Object.assign(at.card, { offsetTop: 100, offsetLeft: 463, offsetWidth: 196 });
  assert.deepEqual(at.ui.covers(), { right: 204 });
  Object.assign(at.card, { offsetLeft: 8 });
  assert.deepEqual(at.ui.covers(), { left: 204 });
});

test('on an upright screen a card about resting takes room from the board too', () => {
  for (const rest of /** @type {const} */ (['break', 'limit'])) {
    const at = solved({ rest });
    const screen = at.byClass('play');
    Object.assign(screen, { clientWidth: 320, clientHeight: 568 });
    Object.assign(at.card, { offsetTop: 360, offsetLeft: 77, offsetWidth: 235 });
    assert.deepEqual(at.ui.covers(), { bottom: 208 });
    Object.assign(screen, { clientWidth: 667, clientHeight: 375 });
    assert.equal(at.ui.covers(), null, 'on its side it stands beside the board');
  }
});

test('while the night is not complete, the last card does not say that all of it is lit', () => {
  for (const earned of [null, { part: 1 }]) {
    const at = solved({ earned, last: true, more: true });
    assert.ok(!at.texts().includes('The whole night is glowing!'));
    assert.ok(at.texts().includes('Night map'));
  }
});

test('after the last part the second way is the map, and none on a used-up day', () => {
  const over = solved({ earned: { part: 20 }, last: true });
  assert.deepEqual(keys(over.card), ['enough', 'next']);
  over.find('next').click();
  assert.equal(over.called('map').length, 1);
  const tired = solved({ earned: { part: 1 }, rest: 'limit' });
  assert.deepEqual(keys(tired.card), ['enough', 'more-time']);
  tired.card.children.at(-1).click();
  tired.called('moreTime')[0][0]();
  assert.deepEqual(keys(tired.card), ['enough', 'next']);
});

test('a light jar takes the place of the heading and the line, and is read aloud', () => {
  const at = solved({ earned: { feat: 'first' } }, { read: true });
  assert.ok(at.card.className.includes('play-card--jar'));
  assert.ok(at.texts().includes('A light jar!'));
  assert.ok(at.texts().includes('Right the first time!'));
  assert.ok([...at.card.walk()].some((node) => node.getAttribute('class') === 'play-jar'), 'the jar is drawn');
  assert.deepEqual(keys(at.card), ['read-aloud', 'again', 'next']);
  assert.deepEqual(at.called('say'), [['Right the first time!', 'cheer']]);
});

test('a jar is told on a used-up day too', () => {
  const at = solved({ earned: { feat: 'again' }, rest: 'limit' });
  assert.ok(at.texts().includes('You kept trying. You did it!'));
  assert.deepEqual(keys(at.card), ['home', 'more-time']);
});

test('an ordinary card holds no jar and no picture of one', () => {
  const at = solved();
  assert.ok(![...at.card.walk()].some((node) => node.getAttribute('class') === 'play-jar'));
});

test('the end of a part lights its lantern, once', () => {
  const lit = (node) => [...node.walk()].filter((child) => child.getAttribute('class') === 'play-lit').length;
  const at = solved({ earned: { part: 1 }, rest: 'limit' });
  assert.equal(lit(at.card), 1);
  at.card.children.at(-1).click();
  at.called('moreTime')[0][0]();
  assert.equal(lit(at.card), 1);
  assert.equal(lit(solved().card), 0);
});
