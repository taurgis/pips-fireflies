/**
 * @file Where Pip's bubble and the solved card go, so that they leave the board,
 * the lanterns and Pip in view. No DOM: the screen passes in what it measured.
 *
 * The board draws Pip just below its lower edge (or at its lower corner), so
 * what starts at his height covers nothing a line or a lantern needs.
 */

const EDGE = 8;
/** From the point that stands for Pip down to where the bubble starts. */
const BELOW = -12;
/** The narrowest bubble that still reads as one. */
const NARROWEST = 150;
/** How far the bubble may come up beside Pip when the buttons leave it too little room. */
const RISE = 28;
/** A tablet's column of buttons at the side (`--hud-side` in ui/base/variables.css), with room. */
const COLUMN = 196;
/** Narrower than this, a tablet's words stack up too high under the board. */
const WIDE_ENOUGH = 220;
/** Home in the top row, with room around it. */
const HOME = 72;

/** Whether the buttons stand at the sides: a phone or a tablet on its side (play.css). */
export const sideways = (width, height) => (width > height && height <= 500) || (width >= 700 && width >= height * 1.25);

/** From Pip's middle to past his side. */
export const pipHalf = (tablet) => (tablet ? 60 : 40);

/**
 * @typedef {{ left: number|null, right: number|null, top: number|null, maxWidth: number }} Spot
 *   `top` null: it stands on the lower edge of the screen
 */

/**
 * @param {Object} at
 * @param {{ x: number, y: number } | null} at.pip
 * @param {number} at.width @param {number} at.height of the screen
 * @param {boolean} at.sides on its side: the buttons stand left and right
 * @param {boolean} at.leftHanded
 * @param {boolean} at.tablet
 * @param {boolean} at.rtl Home is then at the right
 * @param {number} at.floor the top of the buttons under the bubble
 * @param {(maxWidth: number) => number} at.measure how high the bubble is at that width
 * @returns {Spot}
 */
export function bubbleSpot({ pip, width, height, sides, leftHanded, tablet, rtl, floor, measure }) {
  const top = () => {
    const near = rtl ? EDGE : HOME;
    const far = rtl ? HOME : EDGE;
    return { left: near, right: far, top: EDGE, maxWidth: width - near - far };
  };
  if (!pip) return top();
  const half = pipHalf(tablet);
  if (sides && tablet) {
    // A tablet has room under the board: beside Pip, short of the column with the buttons.
    const left = pip.x + half;
    const maxWidth = Math.min(width - left - (leftHanded ? EDGE : COLUMN), 460);
    if (maxWidth >= WIDE_ENOUGH) {
      const start = Math.min(pip.y + BELOW, height - EDGE - measure(maxWidth));
      if (start >= pip.y - RISE) return { left, right: null, top: start, maxWidth };
    }
  }
  if (sides) {
    // The column without buttons: under Home, at the lower edge.
    const widest = tablet ? 280 : 220;
    const maxWidth = leftHanded ? widest - 40 : Math.min(widest, Math.max(NARROWEST - 20, pip.x - half - EDGE));
    const spot = { left: leftHanded ? null : EDGE, right: leftHanded ? EDGE : null, maxWidth };
    return { ...spot, top: Math.max(EDGE, height - EDGE - measure(maxWidth)) };
  }
  const left = pip.x + half;
  const maxWidth = Math.min(width - left - EDGE, tablet ? 460 : 320);
  if (maxWidth < NARROWEST) return top();
  const start = Math.min(pip.y + BELOW, floor - 4 - measure(maxWidth));
  if (start < pip.y - RISE) return top();
  return { left, right: null, top: start, maxWidth };
}

/** How far a light stays from the button over Pip: a finger there draws, it does not ask. */
export const LIGHT_ROOM = 12;
/** The button stays large enough to tap. */
const LOWEST = 44;

/**
 * The size of the see-through button over Pip, as in play.css: half its width, what
 * it reaches above and below the point that stands for him, and where the sign at
 * its lower left ends, from its lower edge.
 */
export const pipButton = (tablet) => (tablet ? { half: 52, above: 30, below: 66, sign: 8 } : { half: 36, above: 20, below: 44, sign: 2 });

/**
 * Where that button stands: on him, and wholly on the screen. It never lies over a
 * light: `cut` is what it loses at the top for that. On a phone on its side the
 * screen ends just under Pip, and the board would be under the button otherwise.
 * `beside`: the buttons would hide the sign, so it stands beside him instead.
 *
 * @param {Object} at
 * @param {{ x: number, y: number }} at.pip
 * @param {number} at.width @param {number} at.height
 * @param {boolean} at.tablet
 * @param {{ x: number, y: number }[]} [at.lights] where the lights of the level are
 * @param {number} [at.floor] the top of the buttons under him
 */
export function pipSpot({ pip, width, height, tablet, lights = [], floor = height }) {
  const { half, above, below, sign } = pipButton(tablet);
  // A screen too small for the button (or not laid out yet) leaves him as he is.
  const keep = (v, low, high) => (high < low ? v : Math.min(Math.max(v, low), high));
  const x = keep(pip.x, half, width - half);
  const y = keep(pip.y, above, height - below);
  let top = y - above;
  for (const light of lights) {
    const clear = Math.abs(light.x - x) >= half + LIGHT_ROOM;
    if (!clear && light.y < y) top = Math.max(top, light.y + LIGHT_ROOM);
  }
  return { x, y, cut: Math.min(top - (y - above), above + below - LOWEST), beside: y + below - sign > floor };
}

/**
 * The card after a level: beside the board on a wide screen, else at the lower
 * edge beside Pip.
 *
 * @param {Object} at
 * @param {{ x: number, y: number } | null} at.pip
 * @param {number} at.width @param {number} at.height
 * @param {boolean} at.leftHanded @param {boolean} at.tablet
 * @param {(spot: Spot) => boolean} [at.wraps] whether its buttons then need two rows
 * @returns {Spot}
 */
export function cardSpot({ pip, width, height, leftHanded, tablet, wraps = () => false }) {
  if (width > height) {
    const maxWidth = tablet ? 280 : 196;
    return { left: leftHanded ? EDGE : null, right: leftHanded ? null : EDGE, top: null, maxWidth };
  }
  const from = (left) => ({ left, right: EDGE, top: null, maxWidth: Math.min(width - left - EDGE, 440) });
  const beside = pip ? pip.x + pipHalf(tablet) : EDGE;
  // Too narrow beside him, or a button would drop to a second row and the card
  // would cover more of the board: the whole width.
  if (width - beside - EDGE < 220 || wraps(from(beside))) return from(EDGE);
  return from(beside);
}
