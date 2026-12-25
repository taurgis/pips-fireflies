/**
 * @file Where Pip, the fireflies around him and the jars stand on the screens, as
 * plain numbers. No Three.js, so that they can be checked by themselves.
 */

/** How far the camera looks down, in radians. */
export const TILT = 0.3;
/** Room around Pip in his own units, and how much of it lies under his feet. */
export const SCENE = Object.freeze({ width: 3.4, height: 2.95, under: 0.42 });
/** Where up to three jars stand beside him: x to the right, z towards the child. */
export const BESIDE = Object.freeze([{ x: -1.15, z: 0.2 }, { x: 1.15, z: 0.35 }, { x: -0.72, z: 0.8 }]);
/** One jar with its lid, in its own units. */
export const JAR = Object.freeze({ width: 1.1, height: 1.5 });

/**
 * @param {number} width @param {number} height of the canvas, in CSS pixels
 * @returns {{ unit: number, x: number, feet: number }} pixels to one of Pip's units, and where his feet are
 */
export function pipLayout(width, height) {
  const unit = Math.min(width / SCENE.width, height / SCENE.height);
  return { unit, x: width / 2, feet: (height + unit * SCENE.height) / 2 - unit * SCENE.under };
}

/**
 * The largest jar that fits in a place of the page, standing on its bottom edge.
 * @param {{ x: number, y: number, width: number, height: number }} box
 */
export function jarLayout({ x, y, width, height }) {
  const unit = Math.min(width / JAR.width, height / JAR.height);
  return { unit, x: x + width / 2, foot: y + height - unit * 0.1 };
}

/** The three fireflies around Pip: their round, how high, and how fast. */
export const FLIGHTS = Object.freeze([
  // High above his ears, low past his feet and high the other way round, so that none crosses his face.
  { color: 'yellow', rx: 1.3, rz: 0.4, y: 1.9, lift: 0.32, spread: 0.2, phase: 2.9, speed: 0.42 },
  { color: 'blue', rx: 1.3, rz: 0.85, y: 0.45, lift: 0.5, spread: 0.6, phase: 0.9, speed: -0.5 },
  // The round of the yellow one, half a turn further and higher up: they never meet.
  { color: 'red', rx: 0.95, rz: -0.4, y: 2.29, lift: 0.01, spread: 0.2, phase: 2.9 + Math.PI, speed: 0.42 },
]);

/**
 * How far the fireflies stand aside for his leap, `dt` seconds later: 0 in their own round,
 * 1 clear of him. They dart aside before he is off the ground and drift back after. The two high
 * ones make little more room (`lift`, `spread`): further up they would cross the name.
 */
export function standAside(way, leaping, dt) {
  return leaping ? Math.min(1, way + dt / 0.3) : Math.max(0, way - dt / 0.6);
}

/** Where firefly `i` is after `t` seconds, in Pip's units, looking the way it flies. */
export function orbit(i, t, way = 0) {
  const { rx, rz, y, lift, spread, phase, speed } = FLIGHTS[i];
  const angle = phase + t * speed;
  const w = way * way * (3 - 2 * way);
  return {
    x: Math.cos(angle) * rx * (1 + 0.15 * w),
    y: y + Math.sin(t * 1.7 + i * 2) * 0.07 + lift * w,
    z: Math.sin(angle) * rz * (1 + spread * w),
    turn: Math.atan2(-Math.sin(angle) * rx * speed, Math.cos(angle) * rz * speed),
  };
}
