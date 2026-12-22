/** Levels and helpers for the tests of core/: the 200 drafts, the examples of docs/reference and a seeded chance. */
import { readFileSync } from 'node:fs';
import { lineThrough } from '../../src/core/path.js';
import { isDrawn } from '../../src/core/session/grab.js';
import { LEVELS as BASIC } from '../../docs/reference/rules/levels.mjs';
import { LEVELS as IDEAS } from '../../docs/reference/ideas/levels.mjs';

export const DRAFTS = JSON.parse(readFileSync(new URL('../../docs/reference/level-drafts.json', import.meta.url), 'utf8'));
export const EXAMPLES = [...BASIC, ...IDEAS];

/** A number from 0 to 1, the same series for the same seed. */
export function chance(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** The lines of the level's own plan. */
export const planLines = (level) => level.flies.map((f, i) => (isDrawn(level, i) && level.plan[i]?.length
  ? lineThrough(level, f.at, level.plan[i]) : null));

/** A line a child might draw: to lanterns, flowers, beds or anywhere, or nothing. */
export function scribble(level, i, R) {
  if (!isDrawn(level, i) || R() < 0.08) return null;
  if (level.plan[i]?.length && R() < 0.35) {
    return lineThrough(level, level.flies[i].at, level.plan[i].map((p) => (R() < 0.8 ? p : [p[0] + R() - 0.5, p[1] + R() - 0.5])));
  }
  const places = [...level.lamps, ...(level.flowers ?? []), ...level.flies, ...(level.sleepers ?? [])].map((x) => x.at);
  const stops = Array.from({ length: 1 + Math.floor(R() * 4) }, () => (R() < 0.8
    ? places[Math.floor(R() * places.length)]
    : [(R() - 0.5) * level.w, (R() - 0.5) * level.h]));
  return lineThrough(level, level.flies[i].at, stops);
}

export const scribbles = (level, R) => level.flies.map((_, i) => scribble(level, i, R));
