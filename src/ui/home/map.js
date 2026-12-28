/**
 * @file The night map: one road through the places of the night, a lantern for
 * every part of ten that can be played, lit when all of it is solved. A tap on a
 * lantern shows the levels of that part. Nothing shows what is missing: no lock,
 * no empty place and no count; further on the road just runs into the night.
 * Each stretch wears the picture of its place, made by `npm run map` of
 * pips-engine from tools/map-scenes.js.
 */

import 'pips-engine/ui/walk/walk.css';
import './places/places.css';
import './map.css';
import { t } from '../../i18n/index.js';
import { LEVELS_PER_PART, levelAt, partOf } from '../../shared/campaign.js';
import { el } from '../base/dom.js';
import { lantern, road } from './art.js';
import { partsOf, stretches, waitingLevel } from './progress.js';

/** Where the road is, 0 to 100 from the left, `s` parts from its start: it passes
 *  the stops in the middle, to the right, in the middle and to the left. */
const bend = (s) => 50 + 23 * Math.sin((s * Math.PI) / 2);
/** Steps of the road in one row. */
const STEPS = 12;
/** The road's places across one row, the `i`-th from the bottom. */
const acrossRow = (i) => Array.from({ length: STEPS + 3 }, (_, k) => bend(i - 0.5 + (k - 1) / STEPS));

/** "11–20", the same in every language and direction. */
const range = (part) => `${levelAt(part, 1)}–${levelAt(part, LEVELS_PER_PART)}`;

/**
 * @param {Object} deps
 * @param {import('../../contracts.js').HomeCallbacks} deps.callbacks
 * @param {HTMLElement} deps.back the button to the screen before
 */
export function createMap({ callbacks, back }) {
  const { levels, solved, newest } = callbacks.getState();
  const parts = partsOf(levels, solved);
  const next = waitingLevel(levels, solved);
  const here = next === null ? null : partOf(next);
  const fresh = newest && 'part' in newest ? newest.part : null;

  const title = el('h1', { text: t('home.mapTitle') });
  const head = el('header', { class: 'home-head' }, [back, title]);
  const node = el('main', { class: 'home home--map' }, [head]);
  /** @type {HTMLElement} the road, or the levels of one part */
  let body;
  /** Takes the levels of a part off the device's back button. */
  let leavePart = null;
  /** The part that is open. */
  let open = null;
  /** In the open part, the button of the first level whose turn it is. */
  let turn = null;
  const stops = new Map();

  function stop(part) {
    const classes = ['btn home-stop', part.lit ? 'is-lit' : '', part.part === here ? 'is-here' : '', part.part === fresh ? 'is-new' : ''];
    const button = el('button', {
      class: classes.filter(Boolean).join(' '), 'data-key': `part-${part.part}`,
      // It begins with the numbers one sees, so that somebody who speaks to the device can name it.
      'aria-label': `${range(part.part)}, ${t(`home.place.${part.place}`)}, ${t('home.levels', { from: levelAt(part.part, 1), to: levelAt(part.part, LEVELS_PER_PART) })}`,
      onClick: () => showPart(part),
    }, [lantern(), el('span', { class: 'home-range', dir: 'ltr', text: range(part.part) })]);
    stops.set(part.part, button);
    return button;
  }

  function roadBody() {
    stops.clear();
    let index = 0;
    const sections = stretches(parts).map((stretch) => {
      const rows = stretch.parts.map((part) => {
        const i = index++;
        const at = bend(i);
        const across = acrossRow(i);
        // The road is lit from a finished lantern on to the next one, so it changes
        // under a lantern. Past the last part there is nothing: it ends there.
        const middle = STEPS / 2 + 1;
        const row = el('div', { class: `home-row walk-over${part.lit ? ' is-lit' : ''}` },
          [road(across, { to: middle, lit: (parts[i - 1] ?? part).lit })]);
        if (i < parts.length - 1) row.append(road(across, { from: middle, lit: part.lit }));
        if (part.reached) {
          const spot = el('div', { class: 'home-spot' }, [stop(part)]);
          spot.style.left = `${at}%`;
          row.append(spot);
          if (part.part === here) {
            // On the side with the most room.
            const side = at > 51 ? 'left' : 'right';
            const pip = el('span', { class: `home-pip home-pip--${side} walk-pip`, 'aria-hidden': 'true' });
            pip.style.left = `${at}%`;
            row.append(pip);
          }
        }
        return row;
      });
      // The road comes in from below, so that the child sees something of the first place.
      if (index === rows.length) rows.unshift(el('div', { class: `home-row walk-over${parts[0].lit ? ' is-lit' : ''}` }, [road(acrossRow(-1), { lit: parts[0].lit })]));
      return el('section', { class: `home-stretch walk-place walk-at--${stretch.place}`, 'aria-label': t(`home.place.${stretch.place}`) }, rows);
    });
    return field(sections);
  }

  /** What scrolls, with the stretches in it from the bottom up. @param {HTMLElement[]} sections */
  const field = (sections) => el('div', { class: 'home-night walk-field' }, [el('div', { class: 'home-road walk-way' }, sections)]);

  function levelButton({ id, state }) {
    const done = state === 'done';
    return el('button', {
      class: `btn home-level is-${state}`, 'data-key': `level-${id}`,
      'aria-label': done ? t('home.levelDone', { number: id }) : t('home.level', { number: id }),
      onClick: () => callbacks.onPlay(id),
    }, [...(done ? [lantern()] : []), el('span', { text: String(id) })]);
  }

  function partBody(part) {
    // Only what can be played: the others come as the child gets there.
    const shown = part.slots.filter((slot) => slot.state !== 'ahead');
    const buttons = shown.map(levelButton);
    turn = buttons[shown.findIndex((slot) => slot.state === 'open')] ?? null;
    return field([el('div', { class: `home-stretch home-inside walk-place walk-at--${part.place}` }, [
      el('p', { class: 'home-range walk-over', dir: 'ltr', text: range(part.part) }),
      el('div', { class: 'home-levels walk-over' }, buttons),
    ])]);
  }

  function put(page) {
    body?.remove();
    body = page;
    node.append(body);
  }

  /** Bring the stop where the child is, or the one just left, into view. */
  function look(part) {
    const button = stops.get(part ?? here) ?? [...stops.values()].at(-1);
    button?.scrollIntoView?.({ block: 'center' });
    return button;
  }

  function showPart(part) {
    open = part.part;
    title.textContent = t(`home.place.${part.place}`);
    // Shown in place of the one below where the screen is low (map.css).
    title.append(el('span', { class: 'home-head-range', dir: 'ltr', text: range(part.part) }));
    put(partBody(part));
    // On a low screen the level whose turn it is may stand under the edge.
    turn?.scrollIntoView?.({ block: 'center' });
    leavePart = callbacks.onLayer('part', () => {
      leavePart = null;
      closePart();
    });
    back.focus();
  }

  function closePart() {
    leavePart?.();
    leavePart = null;
    const left = open;
    open = null;
    title.textContent = t('home.mapTitle');
    put(roadBody());
    look(left)?.focus();
  }

  put(roadBody());
  return {
    node,
    /** Call once the node is on the page. @returns {HTMLElement} what to focus */
    draw: () => look() ?? back,
    /** The back button: from the levels of a part to the road. @returns {boolean} whether it did */
    back() {
      if (open === null) return false;
      closePart();
      return true;
    },
    close() {
      leavePart?.();
      leavePart = null;
    },
  };
}
