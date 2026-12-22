/**
 * @file The play screen: Home, Go, Step back, Wipe, Pip's help, his bubble and
 * the solved card. A first version; package U1 writes it.
 */

import './play.css';
import { registerMessages, t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import messages from './messages.js';

registerMessages('play', messages);

/** Seconds Pip's bubble stays. */
const SAY_SECONDS = 4;

/**
 * @param {HTMLElement} root
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @returns {import('../../contracts.js').PlayUi}
 */
export function createPlayUi(root, callbacks) {
  let screen = null;
  let parts = null;
  let quiet = 0;
  let ready = false;
  let canUndo = false;
  let busy = false;

  const button = (key, label, onClick, extra = '', children = []) => el('button', {
    class: `btn ${extra}`.trim(), 'data-key': key, 'aria-label': label, onClick,
  }, children);

  function close() {
    screen?.remove();
    screen = null;
    parts = null;
    quiet = 0;
  }

  /** @param {string} text @param {import('../../contracts.js').PipMood} [mood] */
  function say(text, mood = 'talk') {
    if (!parts) return;
    parts.bubble.textContent = text;
    parts.bubble.hidden = false;
    quiet = SAY_SECONDS;
    callbacks.onPipSay(text, mood);
  }

  function enable() {
    if (!parts) return;
    parts.go.disabled = busy || !ready;
    parts.undo.disabled = !canUndo;
    parts.clear.disabled = busy || !canUndo;
    parts.help.disabled = busy;
  }

  return {
    start(level) {
      close();
      busy = false;
      const bubble = el('p', { class: 'play-bubble card', 'data-key': 'bubble' });
      bubble.hidden = true;
      parts = {
        bubble,
        go: button('go', t('play.go'), () => callbacks.onGo(), 'btn--primary play-go', [el('span', { text: t('play.go') })]),
        undo: button('undo', t('play.undo'), () => callbacks.onUndo(), '', [icon('undo', 'play')]),
        clear: button('clear', t('play.clear'), () => callbacks.onClear(), '', [icon('close', 'play')]),
        help: button('help', t('play.help'), () => callbacks.onHelp(), 'btn--small play-pip', [el('span', { text: '?' })]),
      };
      screen = el('div', { class: 'play' }, [
        el('div', { class: 'play-top' }, [
          button('home', t('play.home'), () => callbacks.onHome(), '', [icon('home', 'play')]),
          el('h1', { text: t('play.level', { number: level.id }) }),
        ]),
        parts.help,
        bubble,
        el('div', { class: 'play-bottom' }, [parts.undo, parts.go, parts.clear]),
      ]);
      root.append(screen);
      enable();
    },
    sync(state) {
      ready = state.ready;
      canUndo = state.canUndo;
      enable();
    },
    drawing(state) {
      if (parts && state) parts.bubble.hidden = true;
    },
    flying(on) {
      busy = on;
      enable();
    },
    missed() {
      say(t('play.missed'), 'oops');
    },
    solved() {
      if (!screen) return;
      screen.querySelector('.play-bottom').setAttribute('hidden', '');
      parts.help.hidden = true;
      parts.bubble.hidden = true;
      screen.append(el('div', { class: 'play-card card' }, [
        el('h2', { text: t('play.solved') }),
        button('again', t('play.again'), () => callbacks.onAgain(), '', [el('span', { text: t('play.again') })]),
        button('next', t('play.next'), () => callbacks.onNext(), 'btn--primary', [el('span', { text: t('play.next') })]),
      ]));
    },
    pipSays(key, mood) {
      say(t(key), mood);
    },
    pipSaysAfter(key, mood) {
      say(t(key), mood);
    },
    pipAt(point) {
      if (!parts) return;
      parts.help.style.left = `${point.x}px`;
      parts.help.style.top = `${point.y}px`;
    },
    hold() {},
    covers: () => null,
    update(dt) {
      if (quiet <= 0) return;
      quiet -= dt;
      if (quiet <= 0 && parts) parts.bubble.hidden = true;
    },
    close,
  };
}
