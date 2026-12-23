/**
 * @file Pip beside the board: where he stands, the mood he keeps for a moment
 * before he stands still again, and what he looks at.
 */

import { Vector3 } from 'three';
import { createPipAhead } from '../pip/ahead.js';
import { anchors } from '../places/anchors.js';

/** @typedef {import('../../contracts.js').PipMood} PipMood */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */
/** @typedef {{ x: number, z: number }} Spot on the ground of the board */

/** The pose of each mood, and for how many seconds; 0 stays. */
const MOODS = /** @type {const} */ ({
  talk: ['idle', 0], cheer: ['jump', 2.4], point: ['point', 3], oops: ['oops', 3], tired: ['tired', 0], wave: ['wave', 0],
});
/** Seconds his mouth moves for one line. */
const TALK_S = 2.4;
/** Seconds he looks at what a hint names before he looks at the child again. */
const HINT_S = 6;
/**
 * The board lies behind him, and the camera looks down on it: what is further up
 * the screen he sees as higher, and to the side of the child. So he turns to a
 * spot before and above him, and his face stays in view.
 */
const EYES = 1.24;
const RISE = 0.55;
const BEFORE = 5.5;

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
  const gaze = new Vector3();

  function place() {
    pip?.group.position.set(spot.x, spot.y, spot.z);
    if (pip) pip.group.rotation.y = spot.turn;
  }

  /** He is there: what was not made ahead is made now. */
  function ensure() {
    if (pip) return;
    pip = (ahead ?? createPipAhead({ preset: quality })).make();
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
      ahead ??= createPipAhead({ preset: quality });
      return [...ahead.steps, ensure];
    },
    /** Stand at the board of this size. @param {number} w @param {number} h */
    stand(w, h) {
      spot = anchors(w, h).pip;
      hint = null;
      round += 1;
      ensure();
      place();
      timeline.stop('pip');
      pip.setPose('idle');
    },
    /** @param {PipMood} mood */
    mood(mood) {
      const [pose, seconds] = MOODS[mood];
      const mine = ++round;
      timeline.stop('pip');
      pip?.setPose(pose);
      if (mood === 'talk') pip?.say(TALK_S);
      if (seconds) {
        timeline.run('pip', seconds).then(() => {
          if (mine === round) pip?.setPose('idle');
        });
      }
    },
    /** What a hint names, or null. @param {Spot|null} next */
    hint(next) {
      hint = next;
      hinted = HINT_S;
    },
    /**
     * Once a frame: he follows the light under the finger, else a hand on the
     * board (his own try, a lesson, help), else for a moment what a hint names.
     * @param {Spot|null} drawn @param {Spot|null} hand @param {number} dt seconds
     */
    follow(drawn, hand, dt) {
      if (drawn) hint = null;
      else if (hint && (hinted -= dt) <= 0) hint = null;
      const to = drawn ?? hand ?? hint;
      if (!to) pip?.look(null);
      else pip?.look(gaze.set(to.x, EYES + Math.max(0, spot.z - to.z) * RISE, spot.z + BEFORE));
    },
    perk: () => pip?.perk(),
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
    /** The middle of his head. */
    head: () => /** @type {const} */ ([spot.x, 0.9, spot.z]),
    dispose: drop,
  };
}
