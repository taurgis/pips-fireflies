/**
 * @file The screens around a level: the start screen, the settings and the cards
 * over them.
 */

import { levelLimits } from 'pips-engine/platform/play-limits.js';
import { crashReportsAvailable } from '../platform/crash-reports.js';
import { exportSave, importSave, resetProgress, storageWorks } from '../platform/store.js';
import { limitReached } from '../shared/play-time.js';
import { openLayer } from '../ui/base/layer.js';
import { createHome } from '../ui/home/index.js';
import { createPrompts } from '../ui/prompts/index.js';
import { createSettings } from '../ui/settings/index.js';

/** The screens as they are; a test passes its own, so that it needs no page. */
const SCREENS = { createHome, createPrompts, createSettings };

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {{ push(kind: string, onBack: () => void): () => void }} deps.back
 * @param {import('../contracts-sound.js').Reader} deps.reader
 * @param {ReturnType<typeof import('pips-engine/platform/shell.js').createInstall>} deps.install
 * @param {readonly import('../contracts.js').Level[]} deps.levels
 * @param {() => ReturnType<typeof import('./state.js').createState>} deps.state
 * @param {(levelId: number) => void} deps.onPlay
 * @param {(swap: () => void) => void} [deps.pass] makes the level behind the wave
 * @param {() => boolean} deps.playing a level is on the screen
 * @param {() => void} deps.onUpdate
 * @param {() => void} deps.onSettled the start screen is all there: heavy work may begin
 * @param {() => void} deps.onForget progress was reset or restored
 * @param {import('../contracts-sound.js').Audio['sfx']} deps.sfx
 * @param {(canvas: HTMLCanvasElement) => import('../contracts.js').StageView} deps.createStage
 * @param {typeof SCREENS} [deps.screens]
 */
export function createMenus({
  root, back, reader, install, levels, state, onPlay, pass = (swap) => swap(), playing, onUpdate, onSettled, onForget, sfx, createStage,
  screens = SCREENS,
}) {
  let updateReady = false;
  /** A crash that no grown-up has been asked about yet. */
  let crashed = false;
  let leaveSettings = () => {};

  /** Built into the game by tools/privacy/: the page about what is kept and sent. */
  const privacyPage = () => './privacy.html';

  const prompts = screens.createPrompts({
    privacyPage,
    onLayer: back.push,
    onReadAloud: (text) => reader.speak(text),
    canReadAloud: () => reader.canSpeak(),
  });

  /** A choice in the settings. Switching the sound on is answered at once. */
  function choose(patch) {
    const wasMuted = state().save.muted;
    state().change(patch);
    if (wasMuted && patch.muted === false) sfx('button', { keep: true });
  }

  /** More play time today, stored at once. */
  function giveExtraTime() {
    state().keep({ playToday: levelLimits.more(state().save) });
    state().store();
  }

  /** The sum, and then more time. @param {() => void} granted runs after the right answer only */
  function moreTime(granted) {
    prompts.askGrownUp(() => {
      giveExtraTime();
      granted();
    });
  }

  /**
   * @param {'settings'|'grownups'|'language'} name the grown-ups' corner asks the sum first
   * @param {{ part?: string }} [options] which part of the corner
   */
  function openSettings(name, options) {
    openLayer(back.push, 'settings', (leave) => {
      leaveSettings = leave;
      settings.open(name, options);
      return settings;
    });
  }

  function askAboutCrash() {
    const { crashReports, crashPromptDismissed } = state().save;
    // Never over an open level: the question waits for the start screen.
    if (!crashed || playing() || crashReports || crashPromptDismissed) return;
    crashed = false;
    prompts.crash({
      // The switch is in the corner, beside what is sent; it stays off until a grown-up turns it on.
      onGrownups: () => openSettings('grownups', { part: 'about' }),
      onNo: () => state().change({ crashPromptDismissed: true }),
    });
  }

  /** Today's time is used up: Play says so, and a grown-up can add some right there. */
  function play(levelId) {
    if (limitReached(state().save)) {
      prompts.tired({ onMoreTime: () => moreTime(() => prompts.added({ onPlay: () => play(levelId) })) });
      return;
    }
    pass(() => {
      home.close();
      onPlay(levelId);
    });
  }

  const home = screens.createHome(root, {
    getState() {
      const { solved, feats, newest, muted, soundChosen } = state().save;
      return {
        solved,
        feats,
        newest,
        muted,
        soundChosen,
        updateReady,
        evening: false,
        levels: levels.map(({ id, place, dots }) => ({ id, place, dots })),
        quality: state().save.quality,
      };
    },
    onPlay(levelId) {
      // Playing without answering is a no, as in the other games: the question comes once.
      if (!state().save.soundChosen) state().change({ muted: true, soundChosen: true });
      play(levelId);
    },
    onSettings: () => openSettings('settings'),
    onLanguage: () => openSettings('language'),
    onSound: (muted) => state().change({ muted, soundChosen: true }),
    onUpdate,
    // Kept while the sound wakes: this tap is often the one that wakes it.
    onSfx: (name) => sfx(name, { keep: true }),
    onReadAloud: (text) => reader.speak(text),
    canReadAloud: () => reader.canSpeak(),
    onLayer: back.push,
    createStage,
    onSettled,
  });

  const settings = screens.createSettings(root, {
    privacyPage,
    getSave: () => state().save,
    onChange: choose,
    onReset() {
      onForget();
      state().replace(resetProgress(state().save));
    },
    onExport: exportSave,
    onImport(text) {
      const restored = importSave(text);
      if (restored.status === 'ok') {
        onForget();
        state().replace(restored.save);
      }
      return restored.status;
    },
    storageWorks,
    hasVoice: () => reader.hasVoice(),
    onVoices: (listener) => reader.onVoices(listener),
    onSfx: sfx,
    installWay: () => install.way(),
    offlineReady: () => install.offlineReady(),
    onInstall: () => install.ask(),
    onInstallChange: (listener) => install.onChange(listener),
    onExtraTime: giveExtraTime,
    onLayer: back.push,
    crashAvailable: crashReportsAvailable,
    onClose() {
      leaveSettings();
      if (!playing()) home.refresh();
    },
  });

  return {
    moreTime,
    /** @param {'start'|'map'} [name] the night map lies over the start screen */
    showHome(name = 'start') {
      home.open('start');
      if (name === 'map') home.open('map');
      askAboutCrash();
    },
    /** A choice was applied, maybe one that the start screen shows. */
    applied() {
      if (!playing()) home.refresh();
    },
    crashed() {
      crashed = true;
      askAboutCrash();
    },
    updateReady() {
      updateReady = true;
      if (!playing()) home.refresh();
    },
  };
}
