/** The buttons and states of the play screen (docs/plan.md, U1). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { buttonsFor } from '../../../src/ui/play/index.js';
import { level, open } from './harness.js';

const state = (extra = {}) => ({ drawn: 2, total: 2, ready: true, canUndo: true, canRedo: false, ...extra });
const glows = (node) => node.classList.contains('is-glowing');

test('a button appears when it is first of use; a solved level shows them all', () => {
  const auto = { lesson: { idea: 'draw', auto: true } };
  assert.deepEqual(buttonsFor(level(1, auto), true, false), { go: false, help: false, history: false });
  assert.deepEqual(buttonsFor(level(2), true, false), { go: true, help: false, history: false });
  assert.deepEqual(buttonsFor(level(3), true, false), { go: true, help: false, history: false });
  assert.deepEqual(buttonsFor(level(4), true, false), { go: true, help: true, history: false });
  assert.deepEqual(buttonsFor(level(5), true, false), { go: true, help: true, history: true });
  assert.deepEqual(buttonsFor(level(1, auto), false, false), { go: true, help: true, history: true });
  // Left with every line drawn, a level that flies by itself would have no way on.
  assert.equal(buttonsFor(level(1, auto), true, true).go, true);
});

test('the screen shows those buttons', () => {
  const at = open();
  at.ui.start(level(4), false, true);
  assert.equal(at.find('go').hidden, false);
  assert.equal(at.find('undo').hidden, true);
  assert.equal(at.find('clear').hidden, true);
  assert.equal(at.byClass('play-sign').hidden, false);
  at.ui.start(level(2), false, true);
  assert.equal(at.byClass('play-sign').hidden, true);
  assert.ok(at.find('home'));
  assert.equal(at.words(at.byClass('play-label')), 'Level 2');
});

test('on a new level 2, Go appears when both lines are there, and then stays', () => {
  const at = open();
  at.ui.start(level(2), false, true);
  assert.equal(at.find('go').hidden, true);
  at.ui.sync(state({ drawn: 1, ready: false }));
  assert.equal(at.find('go').hidden, true);
  at.ui.sync(state());
  assert.equal(at.find('go').hidden, false);
  assert.equal(glows(at.find('go')), true);
  at.ui.sync(state({ drawn: 1, ready: false }));
  assert.equal(at.find('go').hidden, false);
  at.ui.start(level(2), false, false);
  assert.equal(at.find('go').hidden, false, 'a level solved before has it from the start');
});

test('Go looks off until every light has a line, and still answers a tap', () => {
  const at = open();
  at.ui.start(level(), false, false);
  const go = at.find('go');
  assert.equal(go.getAttribute('aria-disabled'), 'true');
  assert.equal(go.disabled, false);
  go.click();
  assert.equal(at.called('go').length, 1, 'the game makes the light without a line pulse');
  assert.equal(glows(go), false);
  at.ui.sync(state());
  assert.equal(go.getAttribute('aria-disabled'), 'false');
  assert.equal(glows(go), true);
});

test('during the flight Step back and Home work, Go, Wipe and Pip do not', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.sync(state());
  at.ui.flying(true);
  at.find('go').click();
  assert.equal(at.called('go').length, 0);
  assert.equal(at.find('clear').disabled, true);
  assert.equal(at.find('help').disabled, true);
  assert.equal(at.find('undo').disabled, false);
  at.find('undo').click();
  at.find('home').click();
  assert.equal(at.called('undo').length, 1);
  assert.equal(at.called('home').length, 1);
});

test('Step back and Wipe wait for a change to take back', () => {
  const at = open();
  at.ui.start(level(), false, false);
  assert.equal(at.find('undo').disabled, true);
  assert.equal(at.find('clear').disabled, true);
  at.ui.sync(state({ ready: false, drawn: 1 }));
  at.find('undo').click();
  at.find('clear').click();
  assert.equal(at.called('undo').length, 1);
  assert.equal(at.called('clear').length, 1);
});

test('Step forward comes only when there is a step to go forward to, and Step back stays where it was', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.sync(state());
  assert.equal(at.find('redo').hidden, true);
  const undo = at.find('undo');
  at.ui.sync(state({ canRedo: true }));
  assert.equal(at.find('redo').hidden, false);
  assert.equal(at.find('undo'), undo);
  at.find('redo').click();
  assert.equal(at.called('redo').length, 1);
  at.ui.sync(state());
  assert.equal(at.find('redo').hidden, true);
});

test('after a miss Go does not pulse until a line has changed', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.sync(state());
  at.ui.flying(true);
  at.ui.flying(false);
  at.ui.missed({ why: 'late', lamp: 0, first: { fly: 0, s: 1, color: 'yellow' }, other: { fly: 1, color: 'blue', at: [0, 0] } }, 1);
  assert.equal(glows(at.find('go')), false);
  assert.equal(at.find('go').getAttribute('aria-disabled'), 'false', 'it still works');
  at.ui.sync(state());
  assert.equal(glows(at.find('go')), false, 'a tap that changes nothing does not count');
  at.ui.drawing({ fly: 0, color: 'yellow', spent: null, empty: false });
  at.ui.drawing(null);
  at.ui.sync(state());
  assert.equal(glows(at.find('go')), true);
});

test('the light bar is there only where light is limited, and shows what is left', () => {
  const at = open();
  at.ui.start(level(3), false, false);
  assert.equal(at.find('light'), null);
  at.ui.start(level(11, { light: 8 }), false, false);
  const bar = at.find('light');
  assert.equal(bar.getAttribute('aria-valuenow'), '100');
  at.ui.drawing({ fly: 1, color: 'blue', spent: 0.75, empty: false });
  assert.equal(bar.getAttribute('aria-valuenow'), '25');
  assert.ok(bar.children[0].children[0].getAttribute('class').includes('--blue'), 'the shape says whose light');
  at.ui.drawing({ fly: 1, color: 'blue', spent: 1, empty: true });
  assert.ok(bar.classList.contains('is-empty'));
  at.ui.drawing(null);
  at.ui.sync(state());
  assert.equal(bar.getAttribute('aria-valuenow'), '0', 'it stays after the finger lifts');
  at.find('undo').click();
  assert.equal(bar.getAttribute('aria-valuenow'), '100');
});

test('left-handed turns the buttons round', () => {
  const at = open({ leftHanded: true });
  at.ui.start(level(), false, false);
  assert.ok(at.byClass('play').classList.contains('play--left'));
});

test('the button for help lies over Pip, and he is one', () => {
  const at = open();
  at.ui.start(level(), false, false);
  assert.equal(at.find('help').hidden, true, 'not before the board says where he is');
  at.ui.pipAt({ x: 40, y: 500 });
  const help = at.find('help');
  assert.equal(help.hidden, false);
  assert.deepEqual([help.style.left, help.style.top], ['40px', '500px']);
  assert.equal(help.getAttribute('aria-label'), 'Ask Pip');
});

test('a tap on Pip asks for help, and before that is offered repeats his line', () => {
  const at = open();
  at.ui.start(level(2), false, true);
  at.ui.pipSays('coach.help.lineAny');
  at.find('help').click();
  assert.equal(at.called('help').length, 0);
  assert.deepEqual(at.called('say').map(([text]) => text), ['Draw over my line.', 'Draw over my line.']);
  // Without a voice nothing can be read, so he is not named for it.
  assert.equal(at.find('help').getAttribute('aria-label'), 'Ask Pip');
  const voiced = open({ read: true });
  voiced.ui.start(level(2), false, true);
  assert.equal(voiced.find('help').getAttribute('aria-label'), 'Read to me');

  at.ui.start(level(4), false, true);
  at.find('help').click();
  assert.equal(at.called('help').length, 1);
  assert.equal(at.words(at.find('bubble')), 'This lantern can go first.');
});

test('no help while a finger draws or while the figures arrive', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.drawing({ fly: 0, color: 'yellow', spent: null, empty: false });
  at.find('help').click();
  at.ui.drawing(null);
  at.ui.hold(true);
  at.find('help').click();
  assert.equal(at.called('help').length, 0);
});

test('closing takes the screen away, and late calls do nothing', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.close();
  assert.deepEqual(at.keys(), []);
  at.ui.sync(state());
  at.ui.drawing(null);
  at.ui.flying(false);
  at.ui.update(1);
  at.ui.pipAt({ x: 0, y: 0 });
  assert.equal(at.ui.covers(), null);
});
