import test from 'node:test';
import assert from 'node:assert/strict';
import { exportSave, importSave, loadStore, resetProgress, saveStore, storageWorks } from '../../src/platform/store.js';

const KEY = 'pip-fireflies.v1';
const BACKUP = 'pip-fireflies.v1.backup';
/** What the other Pip games keep on the same origin. */
const OTHERS = {
  'pip-pocket-forts.v2': '{"version":2,"checksum":"x","data":{"beaten":[1,2]}}',
  'pip-pocket-forts.v2.backup': '{"beaten":[1]}',
  'towertactics.v1': '{"beaten":[3]}',
  'pip-wind-ups.v1': '{"version":1,"checksum":"580002d2","data":{"solved":[1,2,3,9]}}',
  'pip-wind-ups.v1.backup': '{"version":1,"checksum":"580002d2","data":{"solved":[1,2,3]}}',
};

/** FNV-1a, as Pip's Wind-Ups seals its copies: `{ version, checksum, data }`, no name of a game. */
function windUpsCopy(data) {
  let hash = 0x811c9dc5;
  for (const char of JSON.stringify(data)) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  return JSON.stringify({ version: 1, checksum: (hash >>> 0).toString(16).padStart(8, '0'), data });
}

/** An in-memory localStorage that records which keys are touched. */
function installStorage(entries = {}) {
  const map = new Map(Object.entries(entries));
  const storage = {
    map,
    touched: new Set(),
    failWrites: false,
    blocked: false,
    getItem(key) {
      if (storage.blocked) throw new Error('SecurityError');
      storage.touched.add(key);
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      if (storage.blocked || storage.failWrites) throw new Error('QuotaExceededError');
      storage.touched.add(key);
      map.set(key, String(value));
    },
    removeItem() {
      throw new Error('the store never removes a key');
    },
    clear() {
      throw new Error('the store never clears storage');
    },
  };
  globalThis.window = { localStorage: storage };
  return storage;
}

const withSolved = (solved) => ({ ...loadStore(), solved });

test('a missing save gives the defaults and writes nothing', () => {
  const storage = installStorage();
  assert.deepEqual(loadStore(), {
    solved: [],
    feats: [],
    newest: null,
    help: {},
    halfway: null,
    muted: true,
    soundChosen: false,
    mix: { master: 1, music: 1, sfx: 0.8 },
    locale: 'en',
    localeChosen: false,
    quality: 'auto',
    calm: false,
    extraClear: false,
    readAloud: true,
    leftHanded: false,
    parental: { limitMin: 0, breakEvery: 0 },
    playToday: { day: '', seconds: 0, bonus: 0, levels: 0, sinceBreak: 0 },
    crashReports: false,
    crashPromptDismissed: false,
    playLog: {},
  });
  assert.equal(storage.map.size, 0);
});

test('every field survives saving and loading', () => {
  installStorage();
  const save = {
    solved: [1, 2, 5],
    feats: ['first', 'again'],
    newest: { feat: 'again' },
    help: { together: 2, order: 0, glow: 9 },
    halfway: { level: 7, of: '0123abcd', lines: [[0, 0, 120, -5]], now: [0, -1], steps: [[-2, -2]], helped: 1, attempts: 2,
      seen: { launches: 2, misses: 2, step: 1, oneChange: false, before: [0, 0] } },
    muted: false,
    soundChosen: true,
    mix: { master: 0.5, music: 0, sfx: 1 },
    locale: 'ar',
    localeChosen: true,
    quality: 'saver',
    calm: true,
    extraClear: true,
    readAloud: false,
    leftHanded: true,
    parental: { limitMin: 30, breakEvery: 5 },
    playToday: { day: '2026-12-21', seconds: 90, bonus: 15, levels: 4, sinceBreak: 2 },
    crashReports: true,
    crashPromptDismissed: true,
    playLog: { '2026-12-19': [600, 2], '2026-12-20': [75, 0] },
  };
  assert.equal(saveStore(save), true);
  assert.deepEqual(loadStore(), save);
});

/** A save with a sound seal around whatever it holds, as a damaged game could write it. */
function stored(data) {
  installStorage();
  saveStore(withSolved([1]));
  const { game, version } = JSON.parse(window.localStorage.getItem(KEY));
  let hash = 0x811c9dc5;
  for (const char of `${game}:${JSON.stringify(data)}`) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  const checksum = (hash >>> 0).toString(16).padStart(8, '0');
  installStorage({ [KEY]: JSON.stringify({ game, version, checksum, data }) });
  return loadStore();
}

test('a bad field falls back on its own and the progress stays', () => {
  const save = stored({
    solved: [3, 1, 1, 2.5, -1, 0, '4', null, 1000],
    muted: false,
    mix: { master: 9, music: -1, sfx: 'loud' },
    locale: 'xx',
    localeChosen: true,
    quality: 'ultra',
    calm: 'yes',
    parental: { limitMin: 7, breakEvery: 3 },
    playToday: { day: 'today', seconds: -5, bonus: 1e9, levels: 2.7 },
    crashReports: 'true',
  });
  assert.deepEqual(save.solved, [1, 3]);
  assert.equal(save.muted, true, 'sound only plays when someone switched it on');
  assert.deepEqual(save.mix, { master: 1, music: 0, sfx: 0.8 });
  assert.equal(save.localeChosen, false);
  assert.equal(save.quality, 'auto');
  assert.equal(save.calm, false);
  assert.deepEqual(save.parental, { limitMin: 0, breakEvery: 3 });
  assert.deepEqual(save.playToday, { day: '', seconds: 0, bonus: 1440, levels: 2, sinceBreak: 0 });
  assert.equal(save.crashReports, false);
});

test('only known clever moments are kept, each once, in the order they came', () => {
  for (const [feats, kept] of [
    [['again', 'nothing', 'first', 'again', 7, null, '__proto__'], ['again', 'first']],
    ['first', []],
    [{ first: true }, []],
    [undefined, []],
  ]) {
    const save = stored({ solved: [3], feats });
    assert.deepEqual(save.feats, kept, JSON.stringify(feats));
    assert.deepEqual(save.solved, [3], 'the progress stays');
  }
});

test('the last thing earned is a part of the night or a clever moment, or nothing', () => {
  for (const [newest, expected] of [
    [{ part: 3 }, { part: 3 }], [{ feat: 'flash' }, { feat: 'flash' }], [{ part: 0 }, null], [{ part: 1.5 }, null],
    [{ part: 9999 }, null], [{ set: 1 }, null], [{ feat: '__proto__' }, null], [{}, null], ['flash', null], [[], null],
  ]) {
    assert.deepEqual(stored({ newest }).newest, expected, JSON.stringify(newest));
  }
});

test('how well an idea went is a number from 0 to 9, by the name of the idea', () => {
  const help = JSON.parse('{"together":2,"later-idea":1,"order":99,"glow":-1,"on":1.7,"draw":"2","__proto__":3,"Bad Name":4}');
  assert.deepEqual(stored({ help }).help, { together: 2, 'later-idea': 1, order: 9, glow: 0, on: 1 });
  assert.equal(Object.getPrototypeOf(stored({ help }).help), Object.prototype);
  for (const junk of [null, 3, 'together', [1, 2]]) assert.deepEqual(stored({ help: junk }).help, {}, String(junk));
});

test('export and import make a round trip, and other text changes nothing', () => {
  installStorage();
  saveStore({ ...withSolved([1, 2]), feats: ['again', 'first'] });
  const text = exportSave();
  const storage = installStorage();
  for (const wrong of ['', 'not json', '{"solved":', '{"solved":[1,2]}', OTHERS['pip-pocket-forts.v2']]) {
    assert.deepEqual(importSave(wrong), { status: 'invalid' }, wrong);
  }
  assert.equal(storage.map.size, 0);
  assert.deepEqual(importSave(`  ${text}\n`).save.solved, [1, 2]);
  assert.deepEqual(loadStore().feats, ['again', 'first']);
  assert.deepEqual(loadStore().solved, [1, 2]);
});

test('a copy of another Pip game is refused, and a copy of this one is not theirs', () => {
  const storage = installStorage();
  assert.deepEqual(importSave(windUpsCopy({ solved: [1, 2, 3], crashReports: false })), { status: 'invalid' });
  assert.equal(storage.map.size, 0);
  const ours = JSON.parse(exportSave(withSolved([1])));
  assert.notEqual(ours.checksum, JSON.parse(windUpsCopy(ours.data)).checksum, 'their check of the seal fails on ours');
});

test('an import never switches crash reports on', () => {
  installStorage();
  const yes = exportSave({ ...loadStore(), crashReports: true });
  installStorage();
  assert.equal(importSave(yes).save.crashReports, false);
  assert.equal(loadStore().crashReports, false);
  saveStore({ ...loadStore(), crashReports: true });
  assert.equal(importSave(yes).save.crashReports, true, 'a yes on this device stays');
});

test('reset takes the progress and leaves the choices and the play time', () => {
  installStorage();
  const save = {
    ...loadStore(),
    solved: [1, 2],
    feats: ['first'],
    newest: { part: 1 },
    help: { together: 3 },
    leftHanded: true,
    parental: { limitMin: 15, breakEvery: 0 },
    playToday: { day: '2026-12-21', seconds: 600, bonus: 0, levels: 3, sinceBreak: 3 },
  };
  const next = resetProgress(save);
  assert.deepEqual([next.solved, next.feats, next.newest, next.help], [[], [], null, {}]);
  assert.deepEqual(loadStore(), next);
  assert.equal(loadStore().playToday.seconds, 600);
  assert.equal(loadStore().leftHanded, true);
});

test('a save of the other Pip games is never read, changed or removed', () => {
  const storage = installStorage(OTHERS);
  loadStore();
  storageWorks();
  saveStore(withSolved([1]));
  saveStore(withSolved([1, 2]));
  importSave(exportSave());
  resetProgress(loadStore());
  storage.map.set(KEY, 'damaged');
  loadStore();
  assert.deepEqual([...storage.touched].sort(), [KEY, BACKUP]);
  for (const [key, value] of Object.entries(OTHERS)) assert.equal(storage.map.get(key), value, key);
});

test('a half-played level that is broken is left out, and nothing else with it', () => {
  installStorage();
  const sound = { level: 7, of: '0123abcd', lines: [[0, 0, 120, -5]], now: [0, -1], steps: [], helped: 0, attempts: 0, seen: {} };
  const read = (halfway) => {
    saveStore({ ...loadStore(), solved: [1, 2], halfway });
    const save = loadStore();
    assert.deepEqual(save.solved, [1, 2]);
    return save.halfway;
  };
  assert.equal(read(sound).level, 7);
  for (const broken of [
    'level 7', { ...sound, level: 0 }, { ...sound, of: 'x' }, { ...sound, lines: [[1]] }, { ...sound, lines: [[0, 0.5]] },
    { ...sound, now: [1] }, { ...sound, now: [] }, { ...sound, steps: [[9, 9]] },
  ]) assert.equal(read(broken), null, JSON.stringify(broken));
});

test('starting again drops the half-played level, and the copy of the progress never holds it', () => {
  installStorage();
  const halfway = { level: 3, of: '0123abcd', lines: [], now: [-1], steps: [], helped: 0, attempts: 0, seen: {} };
  saveStore({ ...loadStore(), solved: [1, 2], halfway });
  assert.equal(JSON.parse(exportSave()).data.halfway, null);
  assert.equal(importSave(exportSave()).status, 'ok');
  saveStore({ ...loadStore(), halfway });
  assert.equal(resetProgress(loadStore()).halfway, null);
});
