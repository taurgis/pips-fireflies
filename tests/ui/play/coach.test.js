/** The stand-in coach: what the play screen needs until package ON writes Pip's. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createCoach } from '../../../src/ui/play/coach.js';
import messages from '../../../src/ui/play/messages.js';
import coachMessages from '../../../src/ui/play/coach-messages.js';

test('a tap on Pip asks for the next step, and says what to do with it', () => {
  let step = 0;
  const coach = createCoach(/** @type {any} */ ({ onHelp: () => ++step }));
  coach.start(/** @type {any} */ ({ id: 9 }), { resumed: false, isNew: false, canHelp: true });
  assert.equal(coach.line, null);
  coach.askPip();
  assert.equal(coach.line.key, 'coach.help1');
  coach.askPip();
  assert.equal(coach.line.key, 'coach.help2');
});

test('without help a tap on Pip repeats his line, also after it has gone', () => {
  const coach = createCoach(/** @type {any} */ ({ onHelp: () => assert.fail('no help yet') }));
  coach.start(/** @type {any} */ ({ id: 2 }), { resumed: false, isNew: true, canHelp: false });
  coach.askPip();
  assert.equal(coach.line, null);
  coach.say('coach.missed', 'oops');
  assert.equal(coach.update(10), true);
  assert.equal(coach.line, null);
  coach.askPip();
  assert.deepEqual(coach.line, { key: 'coach.missed', mood: 'oops' });
});

test('both languages have the same texts', () => {
  const keys = (of) => Object.entries(of).flatMap(([key, value]) => (typeof value === 'object' ? keys(value).map((k) => `${key}.${k}`) : [key]));
  assert.deepEqual(keys(messages.en), keys(messages.nl));
  assert.deepEqual(keys(coachMessages.en), keys(coachMessages.nl));
});
