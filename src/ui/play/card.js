/**
 * @file The card after a solved level: low and quick, with one large Next and a
 * small Again. An ordinary level brings nothing else: the lanterns burn and Pip
 * jumps. A break or a used-up day adds its words (the engine's `rest.js`). A finished part has
 * a calm end of its own (`part-end.js`). The buttons wait for a finger that is
 * still tapping (the engine's `settle.js`).
 */

import { t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { createPartEnd } from './part-end.js';
import { createAdded, createMoreTime, createRest, createText, plain } from 'pips-engine/ui/play/rest.js';
import { drawing } from './shapes.js';

/** @typedef {Parameters<import('../../contracts.js').PlayUi['solved']>[0]} Result */
/** `art`: the drawing of a light jar that stands before the line (`card-jar.js`). */
/** @typedef {{ title: string, line: { text: string, nodes: () => HTMLElement[] } | null, art?: () => SVGElement }} Words */

/**
 * @param {Result} result
 * @param {Words} words the heading, and what Pip says about this level
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @param {(primary: HTMLElement) => void} [onChange] the card has changed: a grown-up added time
 * @param {(event?: MouseEvent) => boolean} [takes] whether this tap counts
 * @returns {{ node: HTMLElement, primary: HTMLElement }} `primary` takes the focus
 */
export function createCard(result, words, callbacks, onChange = () => {}, takes = () => true) {
  if (result.earned && 'part' in result.earned) return createPartEnd(result, words, callbacks, onChange, takes);
  const tap = (run) => (event) => {
    if (takes(event)) run();
  };
  const button = (key, art, text, onClick, extra = '') => el('button', {
    class: `btn ${extra}`.trim(), 'data-key': key, onClick: tap(onClick),
  }, [art, el('span', { text })]);

  /** What the card holds. It changes when a grown-up adds time. */
  function content(rest, added) {
    // A used-up day needs no cheer: "Pip is tired" is the heading then, so that the card stays low.
    /** @type {HTMLElement[]} */
    const nodes = rest === 'limit' ? [] : [el('h2', { text: words.title })];
    // A jar is told even on a used-up day: it was earned just now.
    if (words.line && (rest !== 'limit' || words.art)) nodes.push(createText(words.line, callbacks, words.art ? [words.art()] : [], 'play-said'));
    if (rest) nodes.push(createRest(rest, callbacks));
    else if (added) nodes.push(createAdded());
    else if (result.last && !result.more) nodes.push(createText(plain(t('play.allDone')), callbacks));

    // When the day is used up there is only the way home. `next` is the way on,
    // which after the last level leads to the night map.
    let primary;
    if (rest === 'limit') primary = button('home', icon('home', 'play'), t('play.home'), () => callbacks.onHome(), 'btn--primary play-main');
    else if (result.last) primary = button('next', drawing('map'), t('play.map'), () => callbacks.onMap(), 'btn--primary play-main');
    else primary = button('next', icon('next', 'play'), t('play.next'), () => callbacks.onNext(), 'btn--primary play-main');
    const choices = [primary];
    if (rest !== 'limit') {
      choices.unshift(button('again', icon('again', 'play'), t('play.again'), () => callbacks.onAgain(), 'play-small'));
      // The other level that is open: one that does not appeal never closes the game.
      if (!result.last && result.other !== null) {
        choices.push(button('other', icon('chevronNext', 'play'), t('play.level', { n: result.other }), () => callbacks.onOther(), 'play-small'));
      }
    }
    nodes.push(el('div', { class: 'play-choices' }, choices));
    if (rest === 'limit') nodes.push(createMoreTime(tap(() => callbacks.onMoreTime(goOn))));
    return { nodes, primary };
  }

  let shown = content(result.rest, false);
  const label = result.rest === 'limit' ? t('play.tired') : words.title;
  const look = ['card play-card', result.rest ? 'play-card--rest' : '', words.art ? 'play-card--jar' : ''].filter(Boolean).join(' ');
  const node = el('div', { class: look, role: 'dialog', 'aria-label': label }, shown.nodes);

  /** The same card with Next back. */
  function goOn() {
    for (const old of shown.nodes) old.remove();
    shown = content(null, true);
    node.append(...shown.nodes);
    node.classList.remove('play-card--rest');
    node.setAttribute('aria-label', words.title);
    onChange(shown.primary);
  }

  return { node, primary: shown.primary };
}
