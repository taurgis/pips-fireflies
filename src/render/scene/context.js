/** @file What the board hands to the shows that play on it (`miss.js`, `teach.js`). */

/** @typedef {import('../../contracts.js').Level} Level */
/** @typedef {import('../../contracts.js').Flight} Flight */
/** @typedef {import('../figures/cast.js').CastState} CastState */
/** @typedef {import('./moment.js').Moment} Moment */
/** @typedef {import('./drawing.js').Trace} Trace */

/**
 * What `miss.js` and `teach.js` work with. `show` puts the flight at a step at once, `glide` moves
 * there, forwards or back. `dress` adds figures or marks to every picture until it is given null.
 * `trace` shows a line of its own for light `i`, `rest` the white piece a light still had to fly.
 * `token` gives a function that says false once the board has moved on (a skip or a new level).
 * @typedef {{
 *   level: () => Level, flight: () => Flight, readonly step: number, readonly calm: boolean,
 *   show: (s: number) => void, glide: (s: number, seconds: number) => Promise<void>,
 *   wait: (seconds: number) => Promise<void>, tween: (seconds: number, step: (k: number) => void) => Promise<void>,
 *   dress: (name: string, change: ((cast: CastState, moment: Moment) => void) | null) => void,
 *   trace: (i: number, trace: Trace | null) => void, rest: (path: import('../../contracts.js').Path | null) => void,
 *   token: () => () => boolean, stir: (seconds?: number) => void
 * }} BoardContext
 */

export {};
