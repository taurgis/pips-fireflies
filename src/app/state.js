/**
 * @file The save, and what follows from a change. A stand-in that keeps the save
 * in memory; package P1 writes it.
 */

import { detectLocale, setLocale } from '../i18n/index.js';
import { loadStore, saveStore } from '../platform/store.js';
import { applyCalm } from '../ui/base/calm.js';
import { connectCrashReports } from './crash.js';

/**
 * @param {{ audio: import('../contracts.js').Audio, board: import('../contracts.js').Board|null }} parts
 * @param {{ onApplied(): void, onCrash(): void }} hooks
 */
export function createState(parts, { onApplied, onCrash }) {
  let save = loadStore();

  function apply() {
    setLocale(save.locale ?? detectLocale());
    parts.audio.setMuted(save.muted);
    parts.board?.setCalm(applyCalm(save.calm));
    onApplied();
  }

  function keep(patch) {
    save = { ...save, ...patch };
  }

  const state = {
    get save() { return save; },
    apply,
    keep,
    store() {
      saveStore(save);
    },
    change(patch) {
      keep(patch);
      state.store();
      apply();
    },
    /** @param {number} levelId @param {string[]} [_moments] */
    solved(levelId, _moments) {
      const isNew = !save.solved.includes(levelId);
      if (isNew) keep({ solved: [...save.solved, levelId] });
      state.store();
      return { isNew, earned: /** @type {import('../contracts.js').Earned|null} */ (null) };
    },
    replace(next) {
      save = next;
      apply();
    },
  };
  connectCrashReports(() => save, onCrash);
  return state;
}
