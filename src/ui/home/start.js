/**
 * @file The start screen: Pip with fireflies in the place the child is in, under
 * its sky, the name, one large Play button and the two small ones. The parts that
 * the Pip games share are pips-engine's; until it is answered, the sound button
 * asks about sound.
 */

import {
  languageButton, placeButton, playButton, playLine, settingsButton, soundButton, titleOf, topRow,
} from 'pips-engine/ui/home/parts.js';
import { updateBanner } from 'pips-engine/ui/update/index.js';
import { t } from '../../i18n/index.js';
import { nextLevel } from '../../shared/campaign.js';
import { wordmark } from '../base/brand.js';
import { el } from '../base/dom.js';
import { jarSign, mapSign, placeSign } from './art.js';
import { jarsBeside } from './progress.js';

/**
 * @param {Object} deps
 * @param {import('../../contracts.js').HomeCallbacks} deps.callbacks
 * @param {(name: 'map'|'jars') => void} deps.go
 * @param {ReturnType<typeof import('pips-engine/ui/home/stage.js').createStageHost>} deps.stage
 * @param {'start'|'map'|'jars'|null} deps.from the screen that was left, whose button gets the focus
 */
export function createStart({ callbacks, go, stage: host, from }) {
  const { levels, solved, feats, newest, updateReady } = callbacks.getState();
  // With every level solved, the night starts again at level 1.
  const next = nextLevel(solved, levels.length);
  const { place } = levels.find((level) => level.id === next);

  const play = playButton({
    words: playLine(placeSign(place), el('span', { text: t('home.level', { number: next }) })),
    onClick: () => callbacks.onPlay(next),
  });
  const small = (name, sign) => placeButton(name, sign, t(`home.${name}`), () => go(name));
  const places = { map: small('map', mapSign()), jars: small('jars', jarSign()) };

  const stage = el('div', { class: 'home-stage' });
  // The whole screen, behind all the rest: the canvas with Pip and his place.
  const whole = el('div', { class: 'home-open', 'aria-hidden': 'true' });
  const name = wordmark();
  const node = el('main', { class: `home home--start home-at--${place}` }, [
    el('div', { class: 'home-land', 'aria-hidden': 'true' }),
    whole,
    topRow(languageButton(callbacks.onLanguage), soundButton(callbacks).node, settingsButton(callbacks.onSettings)),
    // The name is a drawing; its words are there for a screen reader.
    titleOf({ mark: name, words: t('home.name') }),
    stage,
    el('div', { class: 'home-actions' }, [play, el('div', { class: 'home-places' }, [places.map, places.jars])]),
    ...(updateReady ? [updateBanner({ onUpdate: () => callbacks.onUpdate() })] : []),
  ]);

  /** Pip in the canvas of the start screen, which is all of it: a tap on him makes him jump. */
  function showPip() {
    const figures = /** @type {const} */ ([place, jarsBeside(feats, newest)]);
    const where = { room: stage, name, quality: callbacks.getState().quality };
    if (!host.mount(whole, (/** @type {import('../../contracts.js').StageView} */ view) => view.showPip(...figures), where)) return;
    stage.onclick = () => {
      host.act();
      // The note of a firefly; with calm motion there is still this.
      callbacks.onSfx('pick');
    };
  }

  return {
    node,
    /** Call once the node is on the page. @returns {HTMLElement} what to focus */
    draw() {
      showPip();
      return places[from] ?? play;
    },
  };
}
