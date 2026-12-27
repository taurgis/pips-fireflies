/**
 * @file Pip beside the board: where he stands, the mood he keeps for a moment
 * before he stands still again, and what he looks at.
 */

import { createPipAhead } from '../pip/ahead.js';
import { anchors } from '../places/anchors.js';

/** @typedef {import('../../contracts.js').PipMood} PipMood */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {{ x: number, z: number }} Spot on the ground of the board */

/** Seconds after which a mood is over; 0: Pip.js knows how long it takes, or it stays. */
const ENDS = /** @type {const} */ ({ talk: 0, cheer: 3.4, point: 3, oops: 3, tired: 0, wave: 0 });
/** Seconds he looks at what a hint names before he looks at the child again. */
const HINT_S = 6;
/**
 * The board lies behind him, and the camera looks down on it: what is further up
 * the screen he sees as higher, and to the side of the child. So he turns to a
 * spot before him, the higher the further up it is, and his face stays in view.
 */
const RISE = 0.55;
const BEFORE = 5.5;
/** The board is seen from above: he holds his chin up, and he stays sitting to point. */
const FROM_ABOVE = Object.freeze({ chin: 0.55, sits: true });
/** Pointing he looks at the thing itself: how high he looks, and where he points with nothing named. */
const EYE_HIGH = 1.1;
/** As far round as he looks for it: further, and the child loses sight of his face. */
const POINT_MOST = 1.7;
const MIDDLE = Object.freeze({ x: 0, z: 0 });
/** A finger this near the middle of his head is on him, in world units. */
const REACH = 0.9;

/**
 * @param {any} scene a Three.js scene
 * @param {QualityPreset} preset
 * @param {ReturnType<typeof import('./timeline.js').createTimeline>} timeline
 */
export function createHost(scene, preset, timeline) {
  let quality = preset;
  /** @type {ReturnType<typeof import('../pip/Pip.js').createPip>|null} */
  let pip = null;
  /** @type {ReturnType<typeof createPipAhead>|null} him, partly made */
  let ahead = null;
  let calm = false;
  /** Where he stands, known before he is made. */
  let spot = { x: 0, y: 0, z: 0, turn: 0 };
  /** Counts the moods, so that the end of an old one does not end the next. */
  let round = 0;
  /** @type {Spot|null} what a hint names, and for how long he still looks there */
  let hint = null;
  let hinted = 0;
  /** @type {[number, number, number]|null} where he looks while he points, so that he does not move after every step of a hand */
  let aimed = null;
  /** The middle of his head. */
  function head() { return /** @type {const} */ ([spot.x, 0.9, spot.z]); }

  function place() {
    pip?.group.position.set(spot.x, spot.y, spot.z);
    if (pip) pip.group.rotation.y = spot.turn;
  }

  /** Where he looks to point at a spot: that way, but never so far round that his face is lost. */
  function towards(/** @type {Spot} */ to) {
    const off = Math.atan2(to.x - spot.x, to.z - spot.z) - spot.turn;
    const way = spot.turn + Math.min(POINT_MOST, Math.max(-POINT_MOST, off));
    const far = Math.hypot(to.x - spot.x, to.z - spot.z);
    return /** @type {[number, number, number]} */ ([spot.x + Math.sin(way) * far, EYE_HIGH, spot.z + Math.cos(way) * far]);
  }

  /** He is there: what was not made ahead is made now. */
  function ensure() {
    if (pip) return;
    pip = (ahead ?? createPipAhead({ preset: quality, ...FROM_ABOVE })).make();
    ahead = null;
    pip.setCalm(calm);
    place();
    scene.add(pip.group);
  }

  function drop() {
    ahead = null;
    if (!pip) return;
    scene.remove(pip.group);
    pip.dispose();
    pip = null;
  }

  return {
    /** The steps that make him, one picture each. */
    steps() {
      if (pip) return [];
      ahead ??= createPipAhead({ preset: quality, ...FROM_ABOVE });
      return [...ahead.steps, ensure];
    },
    /** Stand at the board of this size. @param {number} w @param {number} h */
    stand(w, h) {
      spot = anchors(w, h).pip;
      hint = aimed = null;
      round += 1;
      ensure();
      place();
      timeline.stop('pip');
      pip.setPose(null);
    },
    /** @param {PipMood} mood */
    mood(mood) {
      const seconds = ENDS[mood];
      const mine = ++round;
      timeline.stop('pip');
      aimed = null;
      pip?.setPose(mood);
      if (seconds) {
        timeline.run('pip', seconds).then(() => {
          // A cheer still makes its leaps.
          if (mine === round) pip?.setPose(null);
        });
      }
    },
    /** What a hint names, or null. @param {Spot|null} next */
    hint(next) {
      hint = next;
      aimed = null;
      hinted = HINT_S;
    },
    /**
     * Once a frame: he follows the light under the finger, else a hand on the
     * board (his own try, a lesson, help), else for a moment what a hint names.
     * While he points he lifts a paw towards that thing and keeps looking there.
     * @param {Spot|null} drawn @param {Spot|null} hand @param {number} dt seconds
     */
    follow(drawn, hand, dt) {
      // While the child draws he starts nothing by himself.
      pip?.hush(Boolean(drawn));
      if (drawn) hint = null;
      else if (hint && (hinted -= dt) <= 0) hint = null;
      const to = drawn ?? hand ?? hint;
      if (pip?.pose === 'point' && !drawn) {
        aimed ??= towards(to ?? MIDDLE);
        pip.look(aimed);
        return;
      }
      aimed = null;
      if (!to) pip?.look(null);
      else pip?.look([to.x, Math.max(0, spot.z - to.z) * RISE, spot.z + BEFORE]);
    },
    perk: () => pip?.perk(),
    /** A finger near the middle of his head: he answers it. Says whether it was him.
     * @param {Pick<ReturnType<typeof import('./fit.js').createFit>, 'screenOf'|'unitsFor'>} fit */
    poke(fit, x, y) {
      const at = fit.screenOf(...head());
      if (Math.hypot(x - at.x, y - at.y) * fit.unitsFor(1) > REACH) return false;
      pip?.poke();
      return true;
    },
    /** Built again for another quality, on the same spot. @param {QualityPreset} next */
    rebuild(next) {
      const stood = Boolean(pip);
      drop();
      quality = next;
      if (stood) ensure();
    },
    setCalm(next) {
      calm = next;
      pip?.setCalm(next);
    },
    update: (/** @type {number} */ dt) => pip?.update(dt),
    /** A leap, the start of a pose or a calm fade: worth every frame. */
    get busy() { return Boolean(pip?.busy); },
    head,
    dispose: drop,
  };
}
