/**
 * @file The light jars: only the ones that were earned, each in its own place,
 * with a light of its own. A tap makes it hop and glow and says what it was for.
 * With none yet, Pip sits here by himself.
 */

import './jars.css';
import { t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { jarFor } from '../base/jar.js';

/**
 * What a jar was for: a line that takes the place of the screen's name, with a
 * tap on it to hear it.
 * @param {import('../../contracts.js').HomeCallbacks} callbacks
 */
function createLine(callbacks) {
  const title = el('h1', { text: t('home.jarsTitle') });
  const text = el('span', { 'aria-live': 'polite' });
  const speaker = icon('soundOn', 'home');
  const node = el('button', {
    class: 'card home-line', 'data-key': 'read-aloud', title: t('home.readAloud'),
    // Speech on iOS must start inside the tap itself.
    onClick: () => {
      if (callbacks.canReadAloud()) callbacks.onReadAloud(text.textContent);
    },
  }, [speaker, text]);
  node.hidden = true;

  return {
    title,
    node,
    /** @param {string} words @param {HTMLElement} head the header both stand in */
    show(words, head) {
      speaker.style.display = callbacks.canReadAloud() ? '' : 'none';
      text.textContent = words;
      node.hidden = false;
      title.hidden = true;
      head.classList.add('is-telling');
    },
  };
}

/**
 * @param {Object} deps
 * @param {import('../../contracts.js').HomeCallbacks} deps.callbacks
 * @param {HTMLElement} deps.back the button to the start screen
 * @param {ReturnType<typeof import('pips-engine/ui/home/stage.js').createStageHost>} deps.stage
 */
export function createJarShelf({ callbacks, back, stage }) {
  const { feats, newest, levels, solved } = callbacks.getState();
  const line = createLine(callbacks);
  /** @type {{ key: string, stand: HTMLElement }[]} */
  const stands = [];

  const jars = feats.map((key) => {
    const words = jarFor(key);
    const stand = el('span', { class: 'home-stand' });
    stands.push({ key, stand });
    const button = el('button', { class: 'home-jar', 'data-key': `jar-${key}`, 'aria-label': words }, [
      stand, el('span', { class: 'home-wood' }),
    ]);
    button.addEventListener('click', () => {
      stage.act(key);
      callbacks.onSfx('jar');
      line.show(words, head);
    });
    return button;
  });

  const seat = jars.length ? null : el('div', { class: 'home-seat' });
  const body = el('div', { class: 'home-jarpage' }, jars.length
    ? [el('div', { class: 'home-jars' }, jars)]
    : [seat, el('p', { class: 'home-nojars', text: t('home.noJars') })]);
  const head = el('header', { class: 'home-head' }, [back, line.title, line.node]);
  const node = el('main', { class: 'home home--jars' }, [head, body]);

  /** Where each jar stands in the canvas, measured anew after a resize. */
  const places = () => {
    const base = body.getBoundingClientRect();
    return stands.map(({ key, stand }) => {
      const box = stand.getBoundingClientRect();
      return { key, x: box.left - base.left, y: box.top - base.top, width: box.width, height: box.height };
    });
  };

  return {
    node,
    /** Call once the node is on the page. @returns {HTMLElement} what to focus */
    draw() {
      if (seat) {
        // Under the sky he would sit under now.
        const open = levels.find((level) => !solved.includes(level.id)) ?? levels.at(-1);
        stage.mount(seat, (/** @type {import('../../contracts.js').StageView} */ view) => view.showPip(open.place));
        return back;
      }
      const canvas = stage.mount(body, (/** @type {import('../../contracts.js').StageView} */ view) => view.showJars(places));
      // The one earned last hops, without its sound: the button that led here has one.
      if (canvas && newest && 'feat' in newest && feats.includes(newest.feat)) stage.act(newest.feat);
      return back;
    },
  };
}
