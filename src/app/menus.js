/**
 * @file The screens around a level: the start screen, the settings and the cards
 * over them. A first version; package D1 finishes it.
 */

import { openLayer } from '../ui/base/layer.js';
import { createHome } from '../ui/home/index.js';
import { createPrompts } from '../ui/prompts/index.js';
import { createSettings } from '../ui/settings/index.js';

/**
 * @param {Object} deps
 * @param {HTMLElement} deps.root
 * @param {{ push(kind: string, onBack: () => void): () => void }} deps.back
 * @param {import('../contracts.js').Reader} deps.reader
 * @param {readonly import('../contracts.js').Level[]} deps.levels
 * @param {() => ReturnType<typeof import('./state.js').createState>} deps.state
 * @param {(levelId: number) => void} deps.onPlay
 * @param {() => boolean} deps.playing a level is on the screen
 * @param {() => void} deps.onUpdate
 * @param {import('../contracts.js').Audio['sfx']} deps.sfx
 * @param {(canvas: HTMLCanvasElement) => import('../contracts.js').StageView} deps.createStage
 */
export function createMenus({ root, back, reader, levels, state, onPlay, playing, onUpdate, sfx, createStage }) {
  let updateReady = false;

  const prompts = createPrompts();
  const settings = createSettings();

  const home = createHome(root, {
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
      };
    },
    onPlay(levelId) {
      home.close();
      onPlay(levelId);
    },
    onSettings: () => openLayer(back.push, 'settings', (leave) => {
      settings.open('settings');
      return { close: () => { settings.close(); leave(); } };
    }),
    onLanguage: () => settings.open('language'),
    onSound: (muted) => state().change({ muted, soundChosen: true }),
    onUpdate,
    onSfx: sfx,
    onReadAloud: (text) => reader.speak(text),
    canReadAloud: () => reader.canSpeak(),
    onLayer: back.push,
    createStage,
  });

  return {
    /** @param {() => void} granted runs after the right answer to the sum */
    moreTime(granted) {
      prompts.askGrownUp(granted);
    },
    showHome() {
      home.open('start');
    },
    /** A choice was applied, maybe one that the start screen shows. */
    applied() {
      if (!playing()) home.refresh();
    },
    crashed() {
      prompts.crash();
    },
    updateReady() {
      updateReady = true;
      if (!playing()) home.refresh();
    },
  };
}
