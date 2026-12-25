/**
 * @file The half-played level of the save, as far as its shape goes. Whether it fits its level is
 * checked when it is opened (`core/session/saved.js`).
 */

/** Far above what the game ever keeps, so that a newer version's save is not cut short. */
const MOST_LINES = 128;
const MOST_NUMBERS = 2 * 8192;
const MOST_STEPS = 64;
const MOST_LIGHTS = 8;

/** @returns {value is any} */
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const whole = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;
const count = (value, high) => (whole(value, 0, high) ? value : 0);

function lineList(input) {
  if (!Array.isArray(input) || input.length > MOST_LINES) return null;
  let numbers = 0;
  for (const line of input) {
    if (!Array.isArray(line) || line.length < 2 || line.length % 2) return null;
    numbers += line.length;
    if (numbers > MOST_NUMBERS || !line.every((n) => whole(n, -1e6, 1e6))) return null;
  }
  return input.map((line) => [...line]);
}

/** A row of numbers of lines: -1 none, -2 as the level opens. */
const isRow = (row, lines) => Array.isArray(row) && row.length > 0 && row.length <= MOST_LIGHTS
  && row.every((k) => whole(k, -2, lines - 1));

/**
 * @param {unknown} input @param {number} highest the highest level number there can be
 * @returns {import('../contracts.js').Halfway | null}
 */
export function halfPlayed(input, highest) {
  if (!isObject(input) || !whole(input.level, 1, highest)) return null;
  if (typeof input.of !== 'string' || !/^[0-9a-f]{8}$/.test(input.of)) return null;
  const lines = lineList(input.lines);
  if (!lines || !isRow(input.now, lines.length)) return null;
  const isStack = (stack) => Array.isArray(stack) && stack.length <= MOST_STEPS && stack.every((row) => isRow(row, lines.length));
  const { steps, ahead = [] } = input;
  if (!isStack(steps) || !isStack(ahead)) return null;
  const seen = isObject(input.seen) ? input.seen : {};
  const before = Array.isArray(seen.before) && seen.before.length <= MOST_LIGHTS
    && seen.before.every((k) => whole(k, 0, lines.length - 1)) ? [...seen.before] : null;
  return {
    level: input.level,
    of: input.of,
    lines,
    now: [...input.now],
    steps: steps.map((row) => [...row]),
    ...(ahead.length && { ahead: ahead.map((row) => [...row]) }),
    helped: count(input.helped, 3),
    attempts: count(input.attempts, 9999),
    seen: {
      launches: count(seen.launches, 9999),
      misses: count(seen.misses, 9999),
      step: count(seen.step, 3),
      oneChange: seen.oneChange === true,
      before,
    },
  };
}
