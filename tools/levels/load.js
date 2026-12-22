/** The levels there are: the parts in src/levels/, the drafts, and the live list. */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LEVELS_PER_PART, levelAt } from '../../src/shared/campaign.js';

/** @typedef {import('../../src/contracts.js').Level} Level */

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const PARTS_DIR = join(ROOT, 'src/levels');

/** A draft without what the study noted about it. */
const withoutNotes = ({ draft: _, ...level }) => level;

/** The levels a file holds: `export const LEVELS`, or a list in JSON. @returns {Promise<Level[]>} */
export async function levelsOf(/** @type {string} */ file) {
  if (file.endsWith('.json')) return JSON.parse(readFileSync(file, 'utf8')).map(withoutNotes);
  const module = await import(pathToFileURL(resolve(file)).href);
  if (!Array.isArray(module.LEVELS)) throw new Error(`${file} exports no list LEVELS`);
  return module.LEVELS;
}

/**
 * Every part-NN.js, live or not.
 * @returns {Promise<{ levels: Level[], files: number, faults: string[] }>} `faults`: a file that
 *   does not hold the ten levels of its part
 */
export async function loadParts(dir = PARTS_DIR) {
  const names = readdirSync(dir).filter((name) => /^part-\d\d\.js$/.test(name)).sort();
  /** @type {Level[]} */
  const levels = [];
  const faults = [];
  for (const name of names) {
    const part = Number(name.slice(5, 7));
    const found = await levelsOf(join(dir, name));
    const wanted = Array.from({ length: LEVELS_PER_PART }, (_, i) => levelAt(part, i + 1));
    if (found.map((level) => level.id).join() !== wanted.join()) faults.push(`${name} has to hold levels ${wanted[0]} to ${wanted.at(-1)}, in order`);
    levels.push(...found);
  }
  return { levels, files: names.length, faults };
}

/** The 200 drafts, and what the study noted about each. */
export function loadDrafts() {
  const all = JSON.parse(readFileSync(join(ROOT, 'docs/reference/level-drafts.json'), 'utf8'));
  return {
    levels: /** @type {Level[]} */ (all.map(withoutNotes)),
    notes: /** @type {Map<number, { ideas: string[], tries: number, unlucky: number, again?: string }>} */ (new Map(all.map((level) => [level.id, level.draft]))),
  };
}

/** For every place the level of its part, else its draft. @returns {Promise<Map<number, Level>>} */
export async function everyPlace() {
  const places = new Map(loadDrafts().levels.map((level) => [level.id, level]));
  for (const level of (await loadParts()).levels) places.set(level.id, level);
  return places;
}
