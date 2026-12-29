/**
 * @file The calm end of a part of ten (docs/design.md section 7). The board shows
 * the lit lanterns and Pip waving, so the card holds only the lantern of this part
 * going on, what he says and two ways on, as large and as quiet as each other: stopping is as easy as going on.
 * Neither is yellow, and the focus starts on the card, not on a button.
 */

import { t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { icon } from '../base/icons.js';
import { createLitPart } from './part-lit.js';
import { createAdded, createMoreTime, createRest, createText, plain } from 'pips-engine/ui/play/rest.js';
import { drawing } from './shapes.js';

/**
 * @param {import('./card.js').Result} result with a finished part in `earned`
 * @param {import('./card.js').Words} words
 * @param {import('../../contracts.js').PlayCallbacks} callbacks
 * @param {(card: HTMLElement) => void} [onChange] the card has changed: a grown-up added time
 * @param {(event?: MouseEvent) => boolean} [takes] whether this tap counts
 * @returns {{ node: HTMLElement, primary: HTMLElement }} `primary` takes the focus: the card itself
 */
export function createPartEnd(result, words, callbacks, onChange = () => {}, takes = () => true) {
  const line = words.line ?? plain(t('play.partDone'));
  const node = el('div', { class: 'card play-card play-end', role: 'dialog', 'aria-label': line.text, tabindex: '-1' }, []);
  // Once: a grown-up adding time does not light it again.
  node.append(createLitPart());
  let shown = [];

  const tap = (run) => (event) => {
    if (takes(event)) run();
  };
  const choice = (key, art, text, onClick) => el('button', { class: 'btn', 'data-key': key, onClick: tap(onClick) }, [
    art, el('span', { text: t(text) }),
  ]);

  /** `next` is the way on: through the night, or to the map after the last part. Nothing when
   *  the day is used up. */
  function onward(rest) {
    if (rest === 'limit') return [];
    if (result.last) return [choice('next', drawing('map'), 'play.map', () => callbacks.onMap())];
    return [choice('next', icon('next', 'play'), 'play.onward', () => callbacks.onNext())];
  }

  function fill(rest, added) {
    const nodes = [createText(line, callbacks, [], 'play-said')];
    if (rest) nodes.push(createRest(rest, callbacks));
    else if (added) nodes.push(createAdded());
    else if (result.last && !result.more) nodes.push(createText(plain(t('play.allDone')), callbacks));
    nodes.push(el('div', { class: 'play-choices play-choices--equal' }, [
      choice('enough', icon('moon', 'play'), 'play.enough', () => callbacks.onHome()), ...onward(rest),
    ]));
    if (rest === 'limit') nodes.push(createMoreTime(tap(() => callbacks.onMoreTime(goOn))));
    for (const old of shown) old.remove();
    shown = nodes;
    node.append(...nodes);
  }

  /** After the sum: the same card with the way on back. */
  function goOn() {
    fill(null, true);
    onChange(node);
  }

  fill(result.rest, false);
  return { node, primary: node };
}
