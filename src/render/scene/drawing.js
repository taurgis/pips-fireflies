/**
 * @file Which line each light shows. A line is written into the buffers only when
 * it changed, so that drawing one line does not rewrite the others.
 */

/** @typedef {import('../../contracts.js').Path} Path */
/** `fixed`: the line of a light that nobody draws, so it ends without the knob. */
/** @typedef {{ path: Path, hues: { s: number, color: string }[], pale?: boolean, fixed?: boolean }} Trace */

/** A board has at most this many lights (docs/design.md section 3). */
export const LIGHTS = 4;

const sameHues = (a, b) => a.length === b.length && a.every((hue, i) => hue.s === b[i].s && hue.color === b[i].color);

const same = (/** @type {Trace|null} */ a, /** @type {Trace|null} */ b) => a === b || Boolean(a && b
  && a.path === b.path && Boolean(a.pale) === Boolean(b.pale) && Boolean(a.fixed) === Boolean(b.fixed) && sameHues(a.hues, b.hues));

/** @param {ReturnType<typeof import('../lines/index.js').createLines>} lines made for `LIGHTS` */
export function createDrawing(lines) {
  /** @type {(Trace|null)[]} */
  const shown = Array(LIGHTS).fill(null);
  /** @type {Trace|null} the pale line of help, in a place of its own */
  let guide = null;

  return {
    /** @param {Trace|null} trace */
    guide(trace) {
      if (same(guide, trace)) return;
      guide = trace;
      lines.guide(trace?.path ?? null, trace?.hues);
    },
    /** @param {number} i @param {Trace|null} trace */
    set(i, trace) {
      const next = trace && trace.path.length > 1 ? trace : null;
      if (same(shown[i], next)) return;
      shown[i] = next;
      lines.set(i, next?.path ?? null, next?.hues ?? 'yellow', { pale: next?.pale, fixed: next?.fixed });
    },
    /** What is on the board now. */
    shown: () => shown,
    guided: () => guide,
  };
}
