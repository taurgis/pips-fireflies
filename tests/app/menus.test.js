/** The screens around a level, with screens that only note what they are asked. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMenus } from '../../src/app/menus.js';
import { today } from '../../src/shared/play-time.js';
import { installBrowser } from 'pips-engine/testing/fake-browser.js';

function setUp(save = {}) {
  installBrowser();
  const seen = { played: [], tired: 0, opened: [], forgot: 0, home: [], sounds: [], crash: null };
  let home = null;
  let settings = null;
  let data = { solved: [], feats: [], newest: null, muted: true, soundChosen: false, parental: {}, crashReports: false, ...save };
  const state = {
    get save() { return data; },
    change: (patch) => { data = { ...data, ...patch }; },
    keep: (patch) => { data = { ...data, ...patch }; },
    store() {},
    replace: (next) => { data = next; },
  };
  const menus = createMenus({
    root: null,
    back: { push: () => () => {} },
    reader: { speak() {}, canSpeak: () => false, hasVoice: () => false, onVoices() {} },
    install: {},
    levels: [{ id: 1, place: 'garden', dots: 1 }],
    state: () => state,
    onPlay: (id) => seen.played.push(id),
    playing: () => false,
    onUpdate() {},
    onSettled() {},
    onForget: () => { seen.forgot += 1; },
    sfx: (name) => seen.sounds.push(name),
    createStage: () => null,
    screens: {
      createHome: (_root, callbacks) => {
        home = callbacks;
        return { open: (name) => seen.home.push(name), close() {}, refresh() {} };
      },
      createSettings: (_root, callbacks) => {
        settings = callbacks;
        return { open: (name) => seen.opened.push(name), close() {} };
      },
      createPrompts: () => ({
        askGrownUp: (onPass) => onPass(),
        tired: () => { seen.tired += 1; },
        added() {},
        crash: (answers) => { seen.crash = answers; },
      }),
    },
  });
  return { menus, seen, state, home: () => home, settings: () => settings };
}

test('Play without an answer about sound is a no, and it is asked once', () => {
  const { home, state, seen } = setUp();
  home().onPlay(1);
  assert.deepEqual([state.save.muted, state.save.soundChosen], [true, true]);
  assert.deepEqual(seen.played, [1]);
});

test('a used-up day gives the card about resting instead of the level', () => {
  const playToday = { ...today({}, new Date()), seconds: 20 * 60 };
  const { home, seen } = setUp({ parental: { limitMin: 15 }, playToday, soundChosen: true });
  home().onPlay(1);
  assert.equal(seen.tired, 1);
  assert.deepEqual(seen.played, []);
});

test('starting again in the settings forgets the levels that were half way', () => {
  const { settings, seen } = setUp();
  settings().onReset();
  assert.equal(seen.forgot, 1);
});

test('the night map lies over the start screen', () => {
  const { menus, seen } = setUp();
  menus.showHome('map');
  assert.deepEqual(seen.home, ['start', 'map']);
});

test('after a crash a grown-up is asked once, and a no is kept', () => {
  const { menus, seen, state } = setUp();
  menus.crashed();
  seen.crash.onNo();
  assert.equal(state.save.crashPromptDismissed, true);
  seen.crash = null;
  menus.showHome();
  assert.equal(seen.crash, null);
});
