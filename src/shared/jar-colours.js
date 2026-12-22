/**
 * @file The colour of the firefly in each light jar, one for every clever moment
 * (core/feats.js). The jars on the shelf and the one on the card share them.
 */

export const JAR_COLOURS = Object.freeze({
  flash: '#fff27a', own: '#ff8fd0', short: '#7ef08a', crowd: '#ff9d3c',
  together: '#c58bff', change: '#5fe8d0', first: '#4aa8ff', again: '#ff5d6c',
});
/** @param {string} key */
export const jarColour = (key) => JAR_COLOURS[key] ?? '#ffd23e';
