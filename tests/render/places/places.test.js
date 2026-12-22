/** Every place keeps to the budgets and the rules of the board, and can be freed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Color, Vector3 } from 'three';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { actorInk, plainMaterial, sceneInk } from '../../../src/render/engine/materials.js';
import { anchors, BOARD, MOON_ROOM, PIP_ROOM } from '../../../src/render/places/anchors.js';
import { sceneryMaterial } from '../../../src/render/places/kit.js';
import { freeScenery, placeFor } from '../../../src/render/places/index.js';
import { PARTS } from '../../../src/shared/campaign.js';
import { root } from '../../helpers/files.mjs';

const NAMES = [...new Set(PARTS)];
const PRESETS = ['high', 'balanced', 'saver'];

/** The most obstacles a level may have (docs/level-plan.md section 3): three round, three hedges. */
const ROCKS = [[-1.5, 3.5, 0.8], [1.5, 0.5, 0.8], [0, -3, 0.8], [3, 2, 3, 3.6, 0.3], [-3, 2, -3, 3.6, 0.3], [-0.8, -0.4, 0.8, -0.4, 0.3]];

/** docs/architecture.md section 4: draw calls and triangles, shadow and ink passes included. */
const CALLS = { place: 5, rocks: 3 };
const TRIANGLES = { high: 60_000, balanced: 30_000, saver: 14_000 };

function meshes(object) {
  const found = [];
  object.traverse((node) => {
    if (node.isMesh) found.push(node);
  });
  return found;
}

/** What the engine draws of it in one frame at a quality (render/engine/Engine.js). */
function cost(object, preset) {
  let calls = 0;
  let triangles = 0;
  for (const mesh of meshes(object)) {
    if (mesh.material === sceneInk && preset !== 'high') continue;
    const count = (mesh.geometry.index ?? mesh.geometry.attributes.position).count / 3;
    const passes = mesh.castShadow && preset !== 'saver' ? 2 : 1;
    calls += passes;
    triangles += count * passes;
  }
  return { calls, triangles };
}

/** The corners of a mesh, as points. */
function corners(mesh) {
  const at = mesh.geometry.attributes.position;
  return Array.from({ length: at.count }, (_, i) => new Vector3().fromBufferAttribute(at, i));
}

/** Levels of every draft, so that the real obstacles of a place are counted too. */
const DRAFTS = JSON.parse(readFileSync(join(root, 'docs/reference/level-drafts.json'), 'utf8'));
const LEVELS = Array.isArray(DRAFTS) ? DRAFTS : DRAFTS.levels;

for (const name of NAMES) {
  const place = placeFor(name);

  test(`${name}: background and glow`, () => {
    assert.equal(typeof place.background, 'number');
    assert.ok(place.glow > 0 && place.glow <= 1);
    // Added light vanishes on snow and sand, so it is painted there.
    if (name === 'snow' || name === 'beach') assert.ok(place.glow < 0.7);
  });

  for (const preset of PRESETS) {
    test(`${name}, ${preset}: within its draw calls and triangles`, () => {
      const scenery = place.build(preset);
      const fullest = [ROCKS, ...LEVELS.filter((level) => level.place === name).map((level) => level.rocks)];
      const still = cost(scenery, preset);
      assert.ok(meshes(scenery).filter((mesh) => !mesh.userData.ink).length <= 2, 'at most two meshes');
      assert.ok(still.calls <= CALLS.place, `${still.calls} calls`);
      let worst = 0;
      for (const rocks of fullest) {
        const obstacles = place.rocks(rocks, preset);
        const extra = cost(obstacles, preset);
        assert.ok(meshes(obstacles).filter((mesh) => !mesh.userData.ink).length <= 1, 'one mesh');
        assert.ok(extra.calls <= CALLS.rocks, `${extra.calls} calls`);
        worst = Math.max(worst, extra.triangles);
        freeScenery(obstacles);
      }
      assert.ok(still.triangles + worst <= TRIANGLES[preset], `${still.triangles} + ${worst} triangles`);
      freeScenery(scenery);
    });
  }

  test(`${name}: standing things stay off the board and never in front of it`, () => {
    const scenery = place.build('high');
    const standing = meshes(scenery).find((mesh) => mesh.name === 'standing');
    if (!standing) return;
    // The camera looks down and towards -z: a point of height y hides the ground y / 1.6 behind it.
    const covered = corners(standing).filter(({ x, y, z }) => {
      const behind = z - Math.max(0, y) / 1.6;
      return Math.abs(x) < BOARD.w / 2 && behind < BOARD.h / 2 && z > -BOARD.h / 2;
    });
    assert.equal(covered.length, 0, `such as ${JSON.stringify(covered[0])}`);
    const { pip, moon } = anchors();
    for (const [spot, room, who] of [[pip, PIP_ROOM, 'Pip'], [moon, MOON_ROOM, 'the moon']]) {
      const near = corners(standing).filter(({ x, z }) => Math.hypot(x - spot.x, z - spot.z) < room);
      assert.equal(near.length, 0, `in the way of ${who}: ${JSON.stringify(near[0])}`);
    }
    freeScenery(scenery);
  });

  test(`${name}: the ground lies under the lines`, () => {
    const scenery = place.build('balanced');
    const ground = meshes(scenery).find((mesh) => mesh.name === 'ground');
    const onTheBoard = corners(ground).filter(({ x, z }) => Math.abs(x) < 3.9 && Math.abs(z) < 5.1);
    assert.ok(onTheBoard.every(({ y }) => y < 0), 'something on the board would cover a line');
    freeScenery(scenery);
  });
}

test('an obstacle reaches as far as the line has to go round, and no further', () => {
  for (const name of NAMES) {
    for (const preset of PRESETS) {
      for (const rock of ROCKS) {
        const object = placeFor(name).rocks([rock], preset);
        const [mesh] = meshes(object);
        const [x1, z1] = rock;
        const [x2, z2] = rock.length === 5 ? [rock[2], rock[3]] : rock;
        const radius = rock.at(-1);
        let widest = 0;
        for (const { x, y, z } of corners(mesh)) {
          if (y < 0.02) continue;
          const dx = x2 - x1;
          const dz = z2 - z1;
          const t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / (dx * dx + dz * dz || 1)));
          widest = Math.max(widest, Math.hypot(x - x1 - dx * t, z - z1 - dz * t));
        }
        assert.ok(widest > radius * 0.85 && widest < radius + 0.2, `${name} ${preset} ${rock}: ${widest.toFixed(2)}`);
        freeScenery(object);
      }
    }
  }
});

test('the garden shows in grey where a line may go', () => {
  const object = placeFor('garden').rocks(ROCKS, 'balanced');
  const place = placeFor('garden').build('balanced');
  const luminance = ({ r, g, b }) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // The middle value: a few white flowers do not make a bush pale.
  const middle = (mesh, wanted) => {
    const { color } = mesh.geometry.attributes;
    const found = corners(mesh).flatMap((point, i) => (wanted(point) ? [luminance(new Color().fromBufferAttribute(color, i))] : []));
    return found.sort((a, b) => a - b)[found.length >> 1];
  };
  const free = middle(meshes(place).find((mesh) => mesh.name === 'ground'), ({ x, z }) => Math.abs(x) < 3.5 && Math.abs(z) < 4.7);
  const blocked = middle(meshes(object)[0], ({ y }) => y > 0.2);
  assert.ok(free > blocked * 1.8, `ground ${free.toFixed(2)}, obstacles ${blocked.toFixed(2)}`);
});

test('everything is freed after ten changes of place, and the shared materials stay', () => {
  const alive = new Set();
  const shared = [sceneryMaterial, sceneInk, actorInk, plainMaterial];
  let lost = 0;
  for (const material of shared) material.addEventListener('dispose', () => { lost += 1; });
  for (let change = 0; change < 10; change++) {
    const place = placeFor(NAMES[change % NAMES.length]);
    const made = [place.build('high'), place.rocks(ROCKS, 'high'), place.rocks([], 'high')];
    for (const object of made) {
      for (const mesh of meshes(object)) {
        if (alive.has(mesh.geometry)) continue;
        alive.add(mesh.geometry);
        mesh.geometry.addEventListener('dispose', () => alive.delete(mesh.geometry));
      }
    }
    assert.ok(alive.size > 0);
    for (const object of made) freeScenery(object);
    assert.equal(alive.size, 0, `${alive.size} geometries left after change ${change}`);
  }
  assert.equal(lost, 0);
});

test('built in steps for the warm-up, a place is the same as built at once', () => {
  for (const name of NAMES) {
    const place = placeFor(name);
    const shape = (object) => meshes(object).map((mesh) => `${mesh.name} ${mesh.geometry.attributes.position.count}`);
    const atOnce = place.build('balanced');
    let steps = 0;
    for (const step of place.steps('balanced')) {
      step();
      steps += 1;
    }
    assert.ok(steps >= 2, `${steps} steps`);
    const inSteps = place.build('balanced');
    assert.deepEqual(shape(inSteps), shape(atOnce));
    for (const object of [atOnce, inSteps]) freeScenery(object);
  }
});
