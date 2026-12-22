/**
 * @file A line of Pip on the screen. A light named in it gets its shape beside
 * the name, so that a child who cannot read or tell the colours apart still
 * knows which one is meant.
 */

import { t } from '../../i18n/index.js';
import { el } from '../base/dom.js';
import { drawing } from './shapes.js';

/**
 * A line as the coach gives it: a message key, its variables, and the lights it
 * names: `{ first: 'yellow' }` fills `{first}` with the shape and name of Yellow.
 *
 * @typedef {{ key: string, vars?: Record<string, string|number>,
 *   colors?: Record<string, import('../../contracts.js').Color>,
 *   mood?: import('../../contracts.js').PipMood }} PlayLine
 */

/** Marks where a light stands in the translated text: characters no text holds. */
const OPEN = '\uE000';
const CLOSE = '\uE001';

/** @param {PlayLine} line @returns {{ text: string, nodes: () => HTMLElement[] }} */
export function readLine({ key, vars = {}, colors = {} }) {
  const filled = { ...vars };
  for (const [name, color] of Object.entries(colors)) filled[name] = `${OPEN}${color}${CLOSE}`;
  // Text and colour take turns: the odd parts are colours.
  const parts = t(key, filled).split(new RegExp(`${OPEN}(\\w+)${CLOSE}`));
  const text = parts.map((part, i) => (i % 2 ? t(`play.color.${part}`) : part)).join('');
  const nodes = () => parts.flatMap((part, i) => {
    if (!(i % 2)) return part ? [el('span', { text: part })] : [];
    return [el('span', { class: 'play-color' }, [
      drawing(/** @type {import('../../contracts.js').Color} */ (part)),
      el('span', { text: t(`play.color.${part}`) }),
    ])];
  });
  return { text, nodes };
}
