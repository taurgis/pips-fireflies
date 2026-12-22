/**
 * @file Which line each light shows. A line is written into the buffers only when
 * it changed, so that drawing one line does not rewrite the others.
 */

/** @typedef {import('../../contracts.js').Path} Path */
/** @typedef {{ path: Path, hues: { s: number, color: string }[], pale?: boolean }} Trace */

const sameHues = (a, b) => a.length === b.length && a.every((hue, i) => hue.s === b[i].s && hue.color === b[i].color);

const same = (/** @type {Trace|null} */ a, /** @type {Trace|null} */ b) => a === b || Boolean(a && b
  && a.path === b.path && Boolean(a.pale) === Boolean(b.pale) && sameHues(a.hues, b.hues));

/** @param {ReturnType<typeof import('../lines/index.js').createLines>} lines @param {number} count */
export function createDrawing(lines, count) {
  /** @type {(Trace|null)[]} */
  const shown = Array(count).fill(null);

  return {
    /** @param {number} i @param {Trace|null} trace */
    set(i, trace) {
      const next = trace && trace.path.length > 1 ? trace : null;
      if (same(shown[i], next)) return;
      shown[i] = next;
      lines.set(i, next?.path ?? null, next?.hues ?? 'yellow', { pale: next?.pale });
    },
    /** What is on the board now. */
    shown: () => shown,
  };
}
