/**
 * Whether a level can be solved as the buttons draw: from each light straight to
 * a lantern, or by a flower to one. Most levels need a bend, which the buttons
 * cannot draw yet.
 */
import { createSession } from '../../src/core/session.js';
import { isDrawn } from '../../src/core/session/grab.js';

/** One line from a light, straight from thing to thing, in small steps. */
function draw(session, fly, points) {
  let at = session.level.flies[fly].at;
  const grab = session.grab(at, 0.6);
  if (grab?.fly !== fly) return false;
  const stroke = session.begin(grab);
  for (const to of points) {
    const steps = Math.max(1, Math.ceil(Math.hypot(to[0] - at[0], to[1] - at[1]) / 0.2));
    for (let k = 1; k <= steps; k++) stroke.to([at[0] + ((to[0] - at[0]) * k) / steps, at[1] + ((to[1] - at[1]) * k) / steps]);
    at = to;
  }
  stroke.end();
  return true;
}

/** @returns {{ fly: number, way: ({ lamp: number } | { flower: number })[] }[] | null} */
export function straightWays(level) {
  const flies = level.flies.flatMap((fly, i) => (isDrawn(level, i) && !fly.given ? [i] : []));
  const lamps = level.lamps.map((_, lamp) => ({ lamp }));
  const ways = [...lamps.map((lamp) => [lamp]), ...(level.flowers ?? []).flatMap((_, flower) => lamps.map((lamp) => [{ flower }, lamp]))];
  const point = (step) => ('lamp' in step ? level.lamps[step.lamp] : level.flowers[step.flower]).at;
  const picked = [];
  const pick = (k) => {
    if (k === flies.length) {
      const session = createSession(level);
      if (!flies.every((fly, n) => draw(session, fly, picked[n].map(point)))) return null;
      return session.ready && session.launch().ok ? flies.map((fly, n) => ({ fly, way: picked[n] })) : null;
    }
    for (const way of ways) {
      picked[k] = way;
      const found = pick(k + 1);
      if (found) return found;
    }
    return null;
  };
  return pick(0);
}
