/** @file What only this game's Pip has on: nothing. In Pip's Wind-Ups this is his key. */

/** Bones of its own, after his: `at` is where one turns, in model units. @type {{ name: string, parent: string, at: number[] }[]} */
export const extraBones = [];
/** Its shapes, each with the bone that carries it; without an ink line.
 *  @param {any} _detail @returns {[string, import('three').BufferGeometry][]} */
export const extraParts = (_detail) => [];
/** @param {...any} _args the bones, what motion.js gives and his size, for a game with extras */
export function moveExtras(..._args) {}
