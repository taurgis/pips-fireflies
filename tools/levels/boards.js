/**
 * Random boards on a loose grid, so that they look meant, now and then the same left and right.
 * From docs/reference/level-study/{make,ideas}.mjs. A board is a level without a plan.
 */
import { lineThrough } from '../../src/core/path.js';
import { createGeometry } from '../../src/core/solver.js';
import { placeOf, partOf } from '../../src/shared/campaign.js';
import { HEIGHT, LAMPS_APART, WIDTH, fitFaults } from './fits.js';

/** @typedef {import('../../src/contracts.js').Level} Level */
/** @typedef {{ id: number, role: import('../../src/contracts.js').Role, ideas: string[], lights: number,
 *              lamps: number, symmetric: number }} Want */

const XS = [-3, -1.5, 0, 1.5, 3];
const ZS = [-4.2, -2.8, -1.4, 0, 1.4, 2.8, 4.2];
const COLOURS = ['yellow', 'blue', 'red', 'green'];

export const round = (/** @type {number} */ v) => Math.round(v * 100) / 100 || 0;
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** @param {Want} want @param {() => number} R @returns {Level | null} */
export function board(want, R) {
  const pick = (list) => list[Math.floor(R() * list.length)];
  const symmetric = R() < want.symmetric || want.ideas.includes('mirror');
  /** @type {[number, number][]} */
  const used = [];
  const free = (q, far) => used.every((u) => d(u, q) >= far);
  /** A free spot on the grid that passes `test`. */
  const spot = (test, far = LAMPS_APART + 0.05) => {
    for (let t = 0; t < 60; t++) {
      const q = /** @type {[number, number]} */ ([pick(XS), pick(ZS)]);
      if (test(q) && free(q, far)) {
        used.push(q);
        return q;
      }
    }
    return null;
  };
  /** The same spot on the other side, when nothing is there. */
  const twin = ([x, z]) => {
    const q = /** @type {[number, number]} */ ([-x || 0, z]);
    if (!free(q, LAMPS_APART)) return null;
    used.push(q);
    return q;
  };
  const lights = /** @type {[number, number][]} */ ([]);
  while (lights.length < want.lights) {
    const pair = symmetric && want.lights - lights.length >= 2;
    const q = spot((s) => (Math.abs(s[0]) === 3 || Math.abs(s[1]) >= 2.8) && (!pair || s[0] < -1));
    const other = q && pair ? twin(q) : null;
    if (!q || (pair && !other)) return null;
    lights.push(q, ...(other ? [other] : []));
  }
  const at = /** @type {[number, number][]} */ ([]);
  while (at.length < want.lamps) {
    const pair = symmetric && want.lamps - at.length >= 2 && R() < 0.75;
    const q = spot((s) => (pair ? s[0] < -1 : !symmetric || s[0] === 0));
    const other = q && pair ? twin(q) : null;
    if (!q || (pair && !other)) return null;
    at.push(q, ...(other ? [other] : []));
  }
  // every lantern takes the lights that have the least to do
  const jobs = new Array(want.lights).fill(0);
  const lamps = at.map((q, k) => {
    const size = want.ideas.includes('three') && k === 0 ? 3 : 2;
    const who = [...jobs.keys()].sort((a, b) => jobs[a] - jobs[b] + (R() - 0.5) * 2.2).slice(0, size).sort();
    who.forEach((i) => { jobs[i] += 1; });
    return { at: q, needs: who.map((i) => COLOURS[i]) };
  });
  if (jobs.some((n) => n === 0 || n > 3)) return null;

  const rocks = bushes(want, R, used, symmetric);
  /** @type {any} */
  const level = {
    id: want.id, place: placeOf(want.id), w: WIDTH, h: HEIGHT,
    flies: lights.map((q, i) => ({ at: q, color: COLOURS[i] })), lamps, rocks, plan: lights.map(() => []), role: want.role, dots: 1,
  };
  for (const idea of want.ideas) if (!IDEAS[idea]?.(level, R, { spot, used, symmetric })) return null;
  return fitFaults(level).length ? null : level;
}

/** Up to three bushes and short hedges, none close to a light or a lantern. */
function bushes(/** @type {Want} */ want, R, used, symmetric) {
  const rocks = [];
  const count = partOf(want.id) === 1 || want.id < 14 ? 0 : Math.floor(R() * 4);
  const clearOf = (rock) => used.every((q) => {
    const [x1, z1] = rock;
    const [x2, z2] = rock.length === 5 ? [rock[2], rock[3]] : [x1, z1];
    const vx = x2 - x1;
    const vz = z2 - z1;
    const t = Math.max(0, Math.min(1, ((q[0] - x1) * vx + (q[1] - z1) * vz) / (vx * vx + vz * vz || 1)));
    return Math.hypot(q[0] - x1 - vx * t, q[1] - z1 - vz * t) >= rock[rock.length - 1] + 0.75;
  });
  for (let k = 0; k < count; k++) {
    for (let tries = 0; tries < 30; tries++) {
      const x = round(Math.round((R() - 0.5) * 8) * 0.75);
      const z = round(Math.round((R() - 0.5) * 11) * 0.7);
      let rock = [x, z, R() < 0.5 ? 0.6 : 0.8];
      if (R() < 0.3) rock = R() < 0.6 ? [round(x - 0.8), z, round(x + 0.8), z, 0.3] : [x, round(z - 0.8), x, round(z + 0.8), 0.3];
      const other = rock.length === 3 ? [-x || 0, z, rock[2]] : [round(-rock[0]) || 0, rock[1], round(-rock[2]) || 0, rock[3], rock[4]];
      const both = symmetric && Math.abs(x) > 0.4;
      if (Math.abs(x) <= 3.6 && clearOf(rock) && (!both || clearOf(other))) {
        rocks.push(rock, ...(both ? [other] : []));
        break;
      }
    }
  }
  return rocks;
}

const plainLight = (level, i) => !level.flies[i].asleep && !level.flies[i].route && level.flies[i].mirrors === undefined
  && !level.flies.some((light) => light.mirrors === i);

/** One maker for each idea. Each changes the board, or says that it cannot. */
const IDEAS = {
  // a lantern that asks for two yellow lights: the last colour turns yellow
  twins(level) {
    const last = level.flies.at(-1);
    const gone = last.color;
    if (gone === 'yellow') return false;
    last.color = 'yellow';
    for (const lamp of level.lamps) lamp.needs = lamp.needs.map((c) => (c === gone ? 'yellow' : c));
    level.lamps[0].needs = level.lamps[0].needs.length > 2 ? ['yellow', 'yellow', 'blue'] : ['yellow', 'yellow'];
    return level.lamps.every((lamp, k) => !k || new Set(lamp.needs).size === lamp.needs.length);
  },
  three: (level) => level.lamps.some((lamp) => lamp.needs.length === 3),
  hedgehog(level, R, { used, symmetric }) {
    const pick = (list) => list[Math.floor(R() * list.length)];
    for (let tries = 0; tries < 40; tries++) {
      const q = [symmetric ? 0 : pick([-1.5, -0.75, 0, 0.75, 1.5]), round(Math.round((R() - 0.5) * 9) * 0.7)];
      if (used.every((u) => d(u, q) > 1.85)) {
        level.sleepers = [{ at: q }];
        return true;
      }
    }
    return false;
  },
  sleepyhead(level, R) {
    const can = level.flies.map((_, i) => i).filter((i) => plainLight(level, i));
    if (!can.length) return false;
    level.flies[can[Math.floor(R() * can.length)]].asleep = true;
    return true;
  },
  mirror(level) {
    const [a, b] = level.flies;
    if (a.at[0] === 0 || b.at[0] !== -a.at[0] || b.at[1] !== a.at[1]) return false;
    b.mirrors = 0;
    return level.lamps.every((lamp) => !(lamp.needs.includes('yellow') && lamp.needs.includes('blue')) || lamp.at[0] === 0);
  },
  // the old firefly: a light whose colour nobody shares flies a fixed round past its lanterns
  round(level, R) {
    const can = level.flies.map((_, i) => i).filter((i) => plainLight(level, i) && level.flies.filter((f) => f.color === level.flies[i].color).length === 1);
    if (!can.length) return false;
    const i = can[Math.floor(R() * can.length)];
    const light = level.flies[i];
    const mine = level.lamps.filter((lamp) => lamp.needs.includes(light.color)).sort(() => R() - 0.5);
    if (!mine.length) return false;
    const geo = createGeometry(level);
    let at = geo.ids.home[i];
    const via = mine.flatMap((lamp) => {
      const to = geo.ids.lamp[level.lamps.indexOf(lamp)];
      const way = geo.direct.way(at, to);
      at = to;
      return way;
    });
    light.route = lineThrough(level, light.at, via).map(([x, z]) => [round(x), round(z)]);
    return light.route.length > 1;
  },
  // fences and tickling change nothing on the board itself
  apart(level) {
    level.apart = true;
    return true;
  },
  ticklish(level) {
    level.ticklish = true;
    return true;
  },
  turn(level, R) {
    const order = level.lamps.map((_, k) => k + 1).sort(() => R() - 0.5);
    level.lamps.forEach((lamp, k) => { lamp.n = order[k]; });
    return level.lamps.length > 1;
  },
  // a flower takes over from a light: the last one stays away, its colour comes from the flower
  flower(level, R, { spot }) {
    const q = spot(() => true);
    const last = level.flies.at(-1);
    if (!q || level.flies.length < 3 || last.asleep || last.route) return false;
    level.flowers = [{ at: q, color: last.color }];
    level.flies.pop();
    level.plan.pop();
    return true;
  },
};
