/**
 * @file Where Pip's bubble, the button over him and the solved card go, so that
 * they leave the board, the lanterns and Pip in view. No DOM: the screen passes
 * in what it measured.
 *
 * The board draws Pip just below its lower edge (or at its lower corner), so
 * what starts at his height covers nothing a line or a lantern needs.
 */

const EDGE = 8;
/** From the point that stands for Pip down to where the bubble starts. */
const BELOW = -12;
/** The narrowest bubble that still reads as one, beside Pip on an upright screen. */
const NARROWEST = 150;
/** In the column at the side: narrower than this, a line stands as one word after another. */
const COLUMN_NARROWEST = 170;
/** From the point that stands for Pip up to his ears: a bubble above him ends there. */
const HEAD = 32;
/** How far the bubble may come up beside Pip when the buttons leave it too little room. */
const RISE = 28;
/** A tablet has more room between the board and its lower edge: two lines of Arabic fit in it. */
const RISE_TABLET = 52;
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

/** The parts of the screen that a camera or a rounded corner take: `env(safe-area-inset-*)`. */
/** @typedef {{ top: number, right: number, bottom: number, left: number }} Safe */

const NONE = Object.freeze({ top: 0, right: 0, bottom: 0, left: 0 });

/** How far from each edge of the screen things stay. */
const edges = (/** @type {Safe} */ safe) => ({
  top: Math.max(EDGE, safe.top), right: Math.max(EDGE, safe.right),
  bottom: Math.max(EDGE, safe.bottom), left: Math.max(EDGE, safe.left),
});

const clamp = (v, low, high) => Math.min(Math.max(v, low), high);

/**
 * @typedef {{ left: number|null, right: number|null, top: number|null, maxWidth: number,
 *   stacked?: boolean }} Spot
 *   `top` null: it stands on the lower edge of the screen. `stacked`: so narrow that the
 *   speaker stands above the words.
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
 * @param {Safe} [at.safe]
 * @param {(maxWidth: number, stacked: boolean) => number} at.measure how high the bubble is so
 * @returns {Spot}
 */
export function bubbleSpot({ pip, width, height, sides, leftHanded, tablet, rtl, floor, safe = NONE, measure }) {
  const e = edges(safe);
  const top = () => {
    const near = rtl ? e.left : e.left + HOME - EDGE;
    const far = rtl ? e.right + HOME - EDGE : e.right;
    return { left: near, right: far, top: e.top, maxWidth: width - near - far };
  };
  if (!pip) return top();
  const half = pipHalf(tablet);
  if (sides && tablet) {
    // A tablet has room under the board: beside Pip, short of the column with the buttons.
    const left = pip.x + half;
    const maxWidth = Math.min(width - left - (leftHanded ? e.right : COLUMN + safe.right), 500);
    if (maxWidth >= WIDE_ENOUGH) {
      const start = Math.min(pip.y + BELOW, height - e.bottom - measure(maxWidth, false));
      if (start >= pip.y - RISE_TABLET) return { left, right: null, top: start, maxWidth };
    }
  }
  if (sides) {
    // The column without buttons: under Home, at the lower edge. Left-handed, that is
    // the side where Pip is not.
    const widest = (tablet ? 280 : 220) - (leftHanded ? 40 : 0);
    const beside = pip.x - half - (leftHanded ? e.right : e.left);
    const maxWidth = clamp(beside, COLUMN_NARROWEST, widest);
    // Too little room beside Pip: above him, so that the bubble does not cover him.
    const bottom = !leftHanded && beside < COLUMN_NARROWEST ? pip.y - HEAD : height - e.bottom;
    const stacked = !tablet && maxWidth < 200;
    const spot = { left: leftHanded ? null : e.left, right: leftHanded ? e.right : null, maxWidth, stacked };
    return { ...spot, top: Math.max(e.top, bottom - measure(maxWidth, stacked)) };
  }
  const left = pip.x + half;
  const maxWidth = Math.min(width - left - e.right, tablet ? 460 : 320);
  if (maxWidth < NARROWEST) return top();
  const start = Math.min(pip.y + BELOW, floor - 4 - measure(maxWidth, false));
  if (start < pip.y - RISE) return top();
  return { left, right: null, top: start, maxWidth };
}

/** How far a light stays from the button over Pip: a finger there draws, it does not ask. */
export const LIGHT_ROOM = 12;
/** The button stays large enough to tap. */
const LOWEST = 44;

/**
 * The size of the see-through button over Pip, as in play.css: half its width, and
 * what it reaches above and below the point that stands for him. `sign` is the
 * question mark at its lower left: how large, how far it ends above the lower
 * edge (`raised` where there is no room that low), and where it stands when it
 * goes beside him, from the upper left corner.
 */
export const pipButton = (tablet) => (tablet
  ? { half: 52, above: 30, below: 66, sign: { size: 44, bottom: 4, raised: 8, left: -30, top: 6 } }
  : { half: 36, above: 20, below: 44, sign: { size: 30, bottom: -8, raised: 2, left: -18, top: 2 } });

/**
 * Where that button stands: on him, and wholly on the screen. It never lies over a
 * light: `cut` is what it loses at the top for that. On a phone on its side the
 * screen ends just under Pip, and the board would be under the button otherwise.
 * `sign`: null where the sign stands as the style sheet puts it. Where the buttons
 * would hide it there, it stands beside him; with no room beside him, just above
 * the buttons.
 *
 * @param {Object} at
 * @param {{ x: number, y: number }} at.pip
 * @param {number} at.width @param {number} at.height
 * @param {boolean} at.tablet
 * @param {{ x: number, y: number }[]} [at.lights] where the lights of the level are
 * @param {number} [at.floor] the top of the buttons under him
 * @param {Safe} [at.safe]
 */
export function pipSpot({ pip, width, height, tablet, lights = [], floor = height, safe = NONE }) {
  const { half, above, below, sign } = pipButton(tablet);
  // A screen too small for the button (or not laid out yet) leaves him as he is.
  const keep = (v, low, high) => (high < low ? v : clamp(v, low, high));
  const x = keep(pip.x, half + safe.left, width - half - safe.right);
  const y = keep(pip.y, above, height - below);
  let top = y - above;
  for (const light of lights) {
    const clear = Math.abs(light.x - x) >= half + LIGHT_ROOM;
    if (!clear && light.y < y) top = Math.max(top, light.y + LIGHT_ROOM);
  }
  const cut = Math.min(top - (y - above), above + below - LOWEST);
  if (y + below - sign.bottom <= floor) return { x, y, cut, sign: null };
  // No room that low, under his head where he lies down: a little higher.
  if (y + below - sign.raised <= floor) {
    return { x, y, cut, sign: { left: 0, top: above + below - cut - sign.raised - sign.size } };
  }
  // How far the screen goes on at the left of the button.
  const room = x - half - safe.left;
  const beside = room + sign.left >= 0
    ? { left: sign.left, top: sign.top }
    : { left: 2 - room, top: floor - sign.size - 2 - (y - above + cut) };
  return { x, y, cut, sign: beside };
}

/**
 * The card after a level: beside the board on a wide screen, else at the lower
 * edge beside Pip.
 *
 * @param {Object} at
 * @param {{ x: number, y: number } | null} at.pip
 * @param {number} at.width @param {number} at.height
 * @param {boolean} at.leftHanded @param {boolean} at.tablet
 * @param {Safe} [at.safe]
 * @param {(spot: Spot) => boolean} [at.wraps] whether its buttons then need two rows
 * @returns {Spot}
 */
export function cardSpot({ pip, width, height, leftHanded, tablet, safe = NONE, wraps = () => false }) {
  const e = edges(safe);
  if (width > height) {
    const maxWidth = tablet ? 280 : 196;
    return { left: leftHanded ? e.left : null, right: leftHanded ? null : e.right, top: null, maxWidth };
  }
  const from = (left) => ({ left, right: e.right, top: null, maxWidth: Math.min(width - left - e.right, 440) });
  const beside = pip ? pip.x + pipHalf(tablet) : e.left;
  // Too narrow beside him, or a button would drop to a second row and the card
  // would cover more of the board: the whole width.
  if (width - beside - e.right < 220 || wraps(from(beside))) return from(e.left);
  return from(beside);
}
