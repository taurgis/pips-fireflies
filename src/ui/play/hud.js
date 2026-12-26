/** @file What is on the screen while a level is played: built once per level. */

import { t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { drawing } from './shapes.js';

/** How much light is left for the line, on levels where it is limited. */
function lightBar() {
  const shape = el('span', { class: 'play-light-shape' });
  const fill = el('span', { class: 'play-light-fill' });
  const node = el('div', {
    class: 'card play-light', role: 'meter', 'data-key': 'light',
    'aria-label': t('play.light'), 'aria-valuemin': '0', 'aria-valuemax': '100',
  }, [shape, el('span', { class: 'play-light-track' }, [fill])]);

  /** @param {number} left 0 to 1 @param {import('../../contracts.js').Color} [color] */
  function set(left, color) {
    const percent = Math.round(Math.max(0, Math.min(1, left)) * 100);
    fill.style.width = `${percent}%`;
    node.setAttribute('aria-valuenow', String(percent));
    node.classList.toggle('is-empty', percent === 0);
    shape.replaceChildren(drawing(color ?? 'yellow'));
    // Whose light it is shows only once somebody draws.
    shape.hidden = !color;
  }
  set(1);
  return { node, set };
}

/**
 * @param {import('../../contracts.js').Level} level
 * @param {{ onHome(): void, onGo(): void, onUndo(): void, onRedo(): void, onClear(): void,
 *   onPip(): void, onBubble(): void }} on
 */
export function createHud(level, on) {
  const button = (key, onClick, extra, children) => /** @type {HTMLButtonElement} */ (
    el('button', { class: `btn ${extra}`.trim(), 'data-key': key, onClick }, children));
  const labelled = (key, art) => [art, el('span', { text: t(`play.${key}`) })];

  const home = el('button', {
    class: 'btn btn--small play-home', 'data-key': 'home', 'aria-label': t('play.home'), onClick: on.onHome,
  }, [icon('home', 'play')]);
  const go = button('go', on.onGo, 'btn--primary play-go', labelled('go', icon('play', 'play')));
  const undo = button('undo', on.onUndo, 'play-side', labelled('undo', icon('undo', 'play')));
  const redo = button('redo', on.onRedo, 'play-side play-redo', labelled('redo', icon('redo', 'play')));
  // Named for a screen reader also where only its drawing is seen.
  redo.setAttribute('aria-label', t('play.redo'));
  redo.hidden = true;
  const clear = button('clear', on.onClear, 'play-side', labelled('clear', drawing('wipe')));

  const line = el('span', { class: 'play-line-text', 'aria-live': 'polite' });
  const speaker = icon('soundOn', 'play', 'play-speaker');
  const speakerOff = icon('soundOff', 'play', 'play-speaker');
  // The whole bubble reads aloud: a large target that takes no extra room.
  const bubble = el('button', {
    class: 'card play-bubble', 'data-key': 'bubble', onClick: on.onBubble,
  }, [speaker, speakerOff, line]);
  bubble.hidden = true;

  // Nothing to see but the sign: it lies over the Pip that the board draws.
  const sign = el('span', { class: 'play-sign', 'aria-hidden': 'true' }, [drawing('ask')]);
  const help = /** @type {HTMLButtonElement} */ (el('button', { class: 'play-pip', 'data-key': 'help', onClick: on.onPip }, [sign]));
  help.hidden = true;

  const light = level.light ? lightBar() : null;
  const top = el('div', { class: 'play-top' }, [
    home,
    el('h1', { class: 'card play-label', text: t('play.level', { n: level.id }) }),
    ...(light ? [light.node] : []),
  ]);
  // Step forward stands over Step back, out of the row, so that nothing moves when it comes.
  const back = el('div', { class: 'play-back' }, [redo, undo]);
  const bar = el('div', { class: 'play-bottom' }, [back, go, clear]);
  const node = el('main', { class: 'play' }, [top, help, bubble, bar]);
  return { node, bar, go, undo, redo, clear, help, sign, bubble, line, speaker, speakerOff, light };
}
