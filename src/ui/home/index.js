/** @file The start screen. A stand-in with a name and Play; package H1 writes it. */

import './home.css';
import { registerMessages, t } from '../../i18n/index.js';
import { nextLevel } from '../../shared/campaign.js';
import { el } from '../base/dom.js';
import messages from './messages.js';

registerMessages('home', messages);

/** @param {HTMLElement} root @param {import('../../contracts.js').HomeCallbacks} callbacks */
export function createHome(root, { getState, onPlay }) {
  let node = null;

  function close() {
    node?.remove();
    node = null;
  }

  /** @param {'start'|'map'|'jars'} [_name] */
  function open(_name) {
    close();
    const { solved, levels } = getState();
    const next = nextLevel(solved, levels.length);
    node = el('div', { class: 'home' }, [
      el('h1', { text: t('home.name') }),
      el('button', { class: 'btn btn--primary home-play', 'data-key': 'play', onClick: () => onPlay(next) }, [
        el('span', { text: t('home.play') }),
        el('small', { text: t('home.level', { number: next }) }),
      ]),
    ]);
    root.append(node);
  }

  return {
    open,
    close,
    /** Draw again, after a choice or a new save. */
    refresh() {
      if (node) open();
    },
  };
}
