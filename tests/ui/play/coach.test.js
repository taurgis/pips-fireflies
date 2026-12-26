/** Pip's coach: every row of the table in docs/onboarding.md section 5, and when he speaks. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../../src/levels/part-01.js';
import { createCoach, QUIET } from '../../../src/ui/play/coach.js';

const level = (id) => LEVELS[id - 1];
const late = { why: 'late', lamp: 0, first: { fly: 0, s: 3, color: 'yellow' }, s: 3, other: { fly: 1, color: 'blue', at: [0, 0] }, gap: 3 };
const state = (drawn = 2, total = 2) => ({ drawn, total, ready: drawn === total, canUndo: drawn > 0 });

/**
 * A coach on a level, with a game that does what the real one does: help goes one step at a time, and
 * lines are whatever the test puts there.
 */
function play(id, { known = 0, isNew = true, canHelp = true, paths = [null, null, null, null], on = level(id) } = {}) {
  const saved = {};
  const calls = [];
  let step = 0;
  const lines = [...paths];
  const callbacks = /** @type {any} */ ({
    onHelp() {
      step = Math.min(3, step + 1);
      calls.push(['help', step]);
      if (step === 2) return { step, fly: 0, path: [] };
      return step === 1 ? { step, lamp: 0 } : { step, paths: [] };
    },
    known: (idea) => saved[idea] ?? known,
    onKnown(idea, n) {
      saved[idea] = n;
      calls.push(['known', idea, n]);
    },
    paths: () => lines,
    onNudge: (fly) => calls.push(['nudge', fly]),
  });
  const coach = createCoach(callbacks);
  coach.start(on, { resumed: false, isNew, canHelp });
  const at = {
    coach, calls, saved,
    said: () => coach.line?.key ?? null,
    helps: () => calls.filter(([name]) => name === 'help').map(([, n]) => n),
    nudges: () => calls.filter(([name]) => name === 'nudge').map(([, fly]) => fly),
    /** A finger draws line `i` and lifts, as the play screen tells it. */
    draw(i = 0, path = [on.flies[i].at, on.lamps[0].at]) {
      coach.drawing({ fly: i, color: on.flies[i].color, spent: null, empty: false });
      lines[i] = path;
      coach.drawing(null);
      const drawn = on.flies.filter((_, k) => lines[k]).length;
      coach.sync(state(drawn, on.flies.length));
    },
    miss(attempts, found = late) {
      coach.flying(true);
      coach.flying(false);
      coach.missed(found, attempts);
    },
    /** Seconds pass, a tenth at a time. */
    wait(seconds) {
      for (let t = 0; t < seconds - 0.05; t += 0.1) coach.update(0.1);
    },
  };
  return at;
}

test('a first miss gets its words, and no help yet', () => {
  const at = play(4);
  at.miss(1);
  assert.equal(at.said(), 'coach.miss.late');
  assert.deepEqual(at.helps(), []);
  assert.equal(at.coach.pulse, null);
});

test('a second miss brings step 1 and takes the number down once', () => {
  const at = play(4, { known: 2 });
  at.miss(1);
  at.miss(2);
  assert.deepEqual(at.helps(), [1]);
  assert.deepEqual(at.calls.filter(([n]) => n === 'known'), [['known', 'together', 1]]);
  assert.equal(at.said(), 'coach.miss.late', 'first what went wrong');
  at.wait(3.6);
  assert.equal(at.said(), 'coach.help.longer', 'then the help');
});

test('a third miss brings the pale line, a fourth only makes Pip call, and step 3 waits for a tap', () => {
  const at = play(6, { known: 2 });
  for (let i = 1; i <= 3; i++) at.miss(i);
  assert.deepEqual(at.helps(), [1, 2]);
  assert.equal(at.coach.pulse, null);
  at.miss(4);
  assert.equal(at.coach.pulse, 'help');
  for (let i = 5; i <= 9; i++) at.miss(i);
  at.wait(200);
  assert.deepEqual(at.helps(), [1, 2], 'never by itself');
  assert.equal(at.calls.filter(([n]) => n === 'known').length, 1);
  at.coach.askPip();
  assert.deepEqual(at.helps(), [1, 2, 3]);
  assert.equal(at.said(), 'coach.help.all');
  assert.equal(at.coach.pulse, 'go', 'the child taps Go');
});

test('Pip has pointed already: after his own try the first miss brings step 1', () => {
  const at = play(3, { canHelp: false });
  assert.equal(at.said(), 'coach.demo');
  at.coach.missed(late, 0);
  assert.equal(at.said(), 'coach.level3.ask');
  assert.equal(at.coach.line.colors.redo, 'yellow');
  assert.deepEqual(at.helps(), []);
  at.miss(1);
  assert.deepEqual(at.helps(), [1]);
  at.miss(2);
  assert.deepEqual(at.helps(), [1, 2]);
});

test('solved without help and with at most one miss counts, anything else does not', () => {
  const counted = (before) => {
    const at = play(4, { known: 1 });
    before(at);
    at.coach.solved({ isNew: true, last: false, rest: null, earned: null, other: null });
    return at.saved.together ?? 1;
  };
  assert.equal(counted(() => {}), 2);
  assert.equal(counted((at) => at.miss(1)), 2);
  assert.equal(counted((at) => { at.miss(1); at.miss(2); }), 0);
  assert.equal(counted((at) => at.coach.askPip()), 1);
});

test('the number stays under ten, and is counted once', () => {
  const at = play(4, { known: 9 });
  at.coach.solved({ isNew: true });
  at.coach.solved({ isNew: true });
  assert.deepEqual(at.calls.filter(([n]) => n === 'known'), [['known', 'together', 9]]);
});

test('a fresh idea: after 7 seconds step 1, then step 2, then nothing more', () => {
  const at = play(4);
  at.draw(0);
  at.wait(QUIET.fresh - 1);
  assert.deepEqual(at.helps(), []);
  at.wait(1.2);
  assert.deepEqual(at.helps(), [1]);
  at.wait(2 * QUIET.fresh - 1);
  assert.deepEqual(at.helps(), [1], 'ignored once, so it takes twice as long');
  at.wait(1.2);
  assert.deepEqual(at.helps(), [1, 2]);
  at.wait(200);
  assert.deepEqual(at.helps(), [1, 2]);
});

test('a known idea is left alone for 25 seconds, and gets step 1 at most', () => {
  const at = play(8, { known: 2 });
  at.draw(0);
  at.wait(QUIET.known - 1);
  assert.deepEqual(at.helps(), []);
  at.wait(1.2);
  assert.deepEqual(at.helps(), [1]);
  at.wait(500);
  assert.deepEqual(at.helps(), [1]);
});

test('the wait grows to three times as long at most', () => {
  const at = play(1, { paths: [null, [[0, 0]]] });
  const times = [];
  let now = 0;
  for (let i = 0; i < 1500; i++) {
    now += 0.1;
    at.coach.update(0.1);
    if (at.nudges().length > times.length) times.push(now);
  }
  assert.deepEqual(times.slice(1, 5).map((t, i) => Math.round(t - times[i])), [14, 21, 21, 21]);
});

test('before the first line only a hand, never an answer', () => {
  const at = play(1);
  at.wait(QUIET.fresh + 0.2);
  assert.deepEqual(at.nudges(), [0], "the lesson's light");
  at.wait(100);
  assert.deepEqual(at.helps(), []);
});

test('after two levels without help the first silence takes 25 seconds', () => {
  const at = play(4, { known: 0 });
  at.coach.solved({ isNew: true });
  const again = play(4, { known: at.saved.together + 1 });
  again.wait(QUIET.fresh + 1);
  assert.deepEqual(again.nudges(), []);
  again.wait(QUIET.known - QUIET.fresh);
  assert.equal(again.nudges().length, 1);
});

test('silence does not count while lights fly, a finger draws, figures arrive or Pip tries', () => {
  const at = play(4);
  at.coach.flying(true);
  at.wait(60);
  at.coach.flying(false);
  at.coach.hold(true);
  at.wait(60);
  at.coach.hold(false);
  at.coach.drawing({ fly: 0, color: 'red', spent: null, empty: false });
  at.wait(60);
  assert.deepEqual([...at.nudges(), ...at.helps()], []);

  const trying = play(3);
  trying.wait(60);
  assert.deepEqual([...trying.nudges(), ...trying.helps()], []);
  trying.coach.askPip();
  assert.equal(trying.said(), 'coach.demo', 'a tap repeats him while he tries');
  assert.deepEqual(trying.helps(), []);
});

test('all lines there and no Go: Pip says to tap it, which is no help', () => {
  const at = play(4);
  at.draw(0);
  at.draw(1);
  at.wait(QUIET.fresh + 0.2);
  assert.equal(at.said(), 'coach.while.ready');
  assert.equal(at.coach.pulse, 'go');
  assert.deepEqual(at.helps(), []);
});

test('a tap on Pip is always the next step', () => {
  const at = play(9, { known: 5 });
  at.coach.askPip();
  at.coach.askPip();
  at.coach.askPip();
  at.coach.askPip();
  assert.deepEqual(at.helps(), [1, 2, 3, 3]);
});

test('before there is help on a new level a tap repeats his line', () => {
  const at = play(2, { canHelp: false });
  at.wait(10);
  at.coach.askPip();
  assert.equal(at.said(), 'coach.level2.say');
  assert.deepEqual(at.helps(), []);
});

test('in the first levels Pip remarks on what a finger drew', () => {
  const at = play(2);
  at.draw(0);
  assert.equal(at.said(), 'coach.while.nice');
  at.draw(1);
  assert.equal(at.said(), 'coach.while.ready');
  at.coach.flying(true);
  assert.equal(at.said(), 'coach.while.off');

  const short = play(1);
  short.draw(0, [level(1).flies[0].at, [-2.6, 1]]);
  assert.equal(short.said(), 'coach.while.further');
});

test('all lines there and a lantern still waits: Pip names the light, not the button', () => {
  const at = play(6);
  const { flies, plan } = level(6);
  at.draw(0, [flies[0].at, plan[0][0]]);
  at.draw(1);
  at.draw(2, [flies[2].at, ...plan[2]]);
  assert.equal(at.said(), 'coach.while.more');
  assert.notEqual(at.coach.pulse, 'go');
  at.draw(0, [flies[0].at, ...plan[0]]);
  assert.equal(at.said(), null, 'nobody is missing');
});

test('later, and when the idea is known, he keeps quiet', () => {
  const later = play(6);
  later.draw(0);
  assert.equal(later.said(), null);
  const known = play(2, { known: 2 });
  known.draw(0);
  assert.equal(known.said(), null);
});

test('lines that help moves are not remarks on the child', () => {
  const at = play(4);
  at.draw(0);
  at.coach.askPip();
  const help = at.said();
  assert.equal(help, 'coach.help.here');
  at.coach.sync(state(1));
  assert.equal(at.said(), help);
});

test('Pip says what happened on the level that teaches it, and only when it is new', () => {
  const at = play(1);
  assert.equal(at.said(), 'coach.level1.say');
  assert.equal(at.coach.solved({ isNew: true }).line.key, 'coach.level1.win');
  assert.deepEqual(play(1, { isNew: false }).coach.solved({ isNew: false }), {});
  assert.equal(play(1, { isNew: false }).said(), null);
});
