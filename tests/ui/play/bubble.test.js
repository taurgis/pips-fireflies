/** Pip's bubble: when it shows, what it says and how it is read. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerMessages, setLocale } from '../../../src/i18n/index.js';
import { readLine } from '../../../src/ui/play/line.js';
import { level, open } from './harness.js';

registerMessages('try', {
  en: { late: '{first} was there. {other} was still here.', missed: 'Nearly! Try another way.', help: 'Look here.' },
  nl: { late: '{first} was er al. {other} was nog hier.' },
});

const miss = { why: 'late', lamp: 0, first: { fly: 0, s: 1, color: 'yellow' }, s: 1, other: { fly: 1, color: 'blue', at: [0, 0] }, gap: 3 };

const shown = (at) => !at.find('bubble').hidden;
const said = (at) => at.called('say').map(([text]) => text);
const drawing = { fly: 0, color: 'yellow', spent: null, empty: false };

/** A screen with Pip saying one line. */
function speaking(options) {
  const at = open(options);
  at.ui.start(level(), false, false);
  at.ui.pipSays('try.missed', 'oops');
  return at;
}

test('a line shows and is heard once, and goes after a while', () => {
  const at = speaking();
  assert.equal(shown(at), true);
  assert.deepEqual(at.called('say'), [['Nearly! Try another way.', 'oops']]);
  at.ui.sync({ drawn: 0, total: 2, ready: false, canUndo: false });
  assert.equal(said(at).length, 1, 'drawing the screen again does not say it again');
  at.ui.update(3);
  assert.equal(shown(at), true);
  at.ui.update(1.1);
  assert.equal(shown(at), false);
});

test('the bubble makes room while a finger draws', () => {
  const at = speaking();
  at.ui.drawing(drawing);
  assert.equal(shown(at), false);
  at.ui.drawing(null);
  assert.equal(shown(at), true);
  assert.equal(said(at).length, 1);
});

test('held, a line waits to be seen and heard', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.hold(true);
  at.ui.pipSays('try.missed');
  assert.equal(shown(at), false);
  assert.deepEqual(said(at), []);
  at.ui.hold(false);
  assert.equal(shown(at), true);
  assert.equal(said(at).length, 1);
});

test('a second miss is said again', () => {
  const at = open();
  at.ui.start(level(), false, false);
  at.ui.missed(miss, 1);
  at.ui.missed(miss, 2);
  assert.equal(said(at).length, 2);
});

test('a line that waits comes when nothing else is said', () => {
  const at = speaking();
  at.ui.pipSaysAfter('try.help');
  assert.equal(at.words(at.find('bubble')), 'Nearly! Try another way.');
  at.ui.update(4.1);
  at.ui.update(0.1);
  assert.equal(at.words(at.find('bubble')), 'Look here.');
});

test('a tap on the bubble reads the line, or chirps it without a voice', () => {
  const voice = speaking({ read: true });
  voice.find('bubble').click();
  assert.deepEqual(voice.called('read'), [['Nearly! Try another way.']]);

  const none = speaking();
  none.find('bubble').click();
  assert.deepEqual(none.called('read'), []);
  assert.equal(said(none).length, 2);
});

test('the bubble is named "Read to me" only when the device can read', () => {
  const voice = speaking({ read: true });
  assert.equal(voice.find('bubble').getAttribute('title'), 'Read to me');

  const none = speaking();
  assert.equal(none.find('bubble').getAttribute('title') ?? null, null);
});

test('a light named in a line has its shape beside the name', () => {
  open();
  const line = readLine({ key: 'try.late', colors: { first: 'yellow', other: 'blue' } });
  assert.equal(line.text, 'Yellow was there. Blue was still here.');
  const marks = line.nodes().filter((node) => node.className === 'play-color');
  assert.deepEqual(marks.map((mark) => mark.children[0].getAttribute('class').split(' ').at(-1)), ['play-icon--yellow', 'play-icon--blue']);
  assert.deepEqual(marks.map((mark) => mark.children[1].textContent), ['Yellow', 'Blue']);
  setLocale('nl');
  assert.equal(readLine({ key: 'try.late', colors: { first: 'red', other: 'green' } }).text, 'Rood was er al. Groen was nog hier.');
});
