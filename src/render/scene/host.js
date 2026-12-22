/**
 * @file Pip beside the board: where he stands, and the mood he keeps for a
 * moment before he stands still again.
 */

import { createPip } from '../pip/Pip.js';
import { anchors } from '../places/anchors.js';

/** @typedef {import('../../contracts.js').PipMood} PipMood */
/** @typedef {import('../../contracts.js').QualityPreset} QualityPreset */

/** The pose of each mood, and for how many seconds; 0 stays. */
const MOODS = /** @type {const} */ ({
  talk: ['idle', 0], cheer: ['jump', 2.4], point: ['point', 3], oops: ['oops', 3], tired: ['tired', 0], wave: ['wave', 0],
});

/**
 * @param {any} scene a Three.js scene
 * @param {QualityPreset} preset
 * @param {ReturnType<typeof import('./timeline.js').createTimeline>} timeline
 */
export function createHost(scene, preset, timeline) {
  let pip = createPip({ preset });
  let calm = false;
  scene.add(pip.group);

  function place(/** @type {{ x: number, y: number, z: number, turn: number }} */ spot) {
    pip.group.position.set(spot.x, spot.y, spot.z);
    pip.group.rotation.y = spot.turn;
  }

  return {
    /** Stand at the board of this size. @param {number} w @param {number} h */
    stand(w, h) {
      place(anchors(w, h).pip);
      timeline.stop('pip');
      pip.setPose('idle');
    },
    /** @param {PipMood} mood */
    mood(mood) {
      const [pose, seconds] = MOODS[mood];
      pip.setPose(pose);
      timeline.stop('pip');
      if (seconds) timeline.run('pip', seconds).then(() => pip.setPose('idle'));
    },
    perk: () => pip.perk(),
    /** Built again for another quality, on the same spot. @param {QualityPreset} next */
    rebuild(next) {
      const { position, rotation } = pip.group;
      const spot = { x: position.x, y: position.y, z: position.z, turn: rotation.y };
      scene.remove(pip.group);
      pip.dispose();
      pip = createPip({ preset: next });
      pip.setCalm(calm);
      place(spot);
      scene.add(pip.group);
    },
    setCalm(next) {
      calm = next;
      pip.setCalm(next);
    },
    update: (/** @type {number} */ dt) => pip.update(dt),
    /** The middle of his head. */
    head: () => /** @type {const} */ ([pip.group.position.x, 0.9, pip.group.position.z]),
    dispose() {
      scene.remove(pip.group);
      pip.dispose();
    },
  };
}
