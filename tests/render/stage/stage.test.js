/**
 * The canvas of the start screen and the jars (docs/plan.md, H1): where things
 * stand, and that they are made in small steps before anything moves. Counted
 * from the scene, without a renderer. How long a step takes on a device is not
 * measured here.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { FLIGHTS, jarLayout, orbit, pipLayout, SCENE, standAside } from '../../../src/render/stage/layout.js';
import { createStageScene } from '../../../src/render/stage/stageScene.js';

const DT = 1 / 30;

/** The meshes that would be drawn. */
function shown(scene) {
  const found = [];
  const look = (node) => {
    if (!node.visible) return;
    if (node.isMesh && node.count !== 0) found.push(node);
    node.children.forEach(look);
  };
  look(scene);
  return found;
}

/** Updates until the figures are in. @returns {number} how many it took */
function settle(content, each = () => {}) {
  for (let n = 1; n <= 300; n++) {
    content.update(DT);
    each(n);
    if (content.settled) return n;
  }
  throw new Error('never settled');
}

const beside = () => [{ key: 'first', x: 20, y: 40, width: 90, height: 130 }, { key: 'own', x: 130, y: 40, width: 90, height: 130 }];

test('Pip and his fireflies fit on every canvas', () => {
  for (const [width, height] of [[300, 200], [375, 330], [768, 500], [200, 600]]) {
    const { unit, x, feet } = pipLayout(width, height);
    assert.equal(x, width / 2);
    assert.ok(unit * SCENE.width <= width + 1e-9 && unit * SCENE.height <= height + 1e-9);
    assert.ok(feet > height / 2 && feet < height);
    FLIGHTS.forEach((_, i) => {
      for (let t = 0; t < 20; t += 0.25) {
        for (const at of [orbit(i, t), orbit(i, t, 1)]) {
          assert.ok(Math.abs(at.x * unit) < width / 2 && at.y > 0 && at.y * unit < feet, `${width}x${height} fly ${i}`);
        }
      }
    });
  }
});

test('the fireflies stand aside before he is off the ground, and drift back after', () => {
  let way = 0;
  for (let t = 0; t < 0.36; t += DT) way = standAside(way, true, DT);
  assert.equal(way, 1);
  for (let t = 0; t < 1; t += DT) way = standAside(way, false, DT);
  assert.equal(way, 0);
  FLIGHTS.forEach((_, i) => {
    const [own, clear] = [orbit(i, 3), orbit(i, 3, 1)];
    assert.ok(clear.y > own.y && Math.abs(clear.z) > Math.abs(own.z) && Math.abs(clear.x) > Math.abs(own.x));
  });
});

test('a jar stands inside its place, on the bottom edge', () => {
  const box = { x: 10, y: 20, width: 100, height: 120 };
  const fit = jarLayout(box);
  assert.equal(fit.x, 60);
  assert.ok(fit.foot <= 140 && fit.foot > 120);
  assert.ok(fit.unit * 1.1 <= 100 + 1e-9 && fit.unit * 1.5 <= 120 + 1e-9);
});

test('the start screen is made one small step at a time, one new mesh after Pip', () => {
  const content = createStageScene();
  content.resize(360, 320);
  content.showPip('pond', ['first', 'own']);
  assert.equal(content.settled, false);
  assert.equal(content.lively, true);
  assert.deepEqual(shown(content.scene), []);
  let before = 0;
  let pipAt = 0;
  const steps = settle(content, (n) => {
    const now = shown(content.scene).length;
    if (!pipAt && now) pipAt = n;
    else assert.ok(now - before <= 1, `step ${n} shows ${now - before} meshes at once`);
    before = now;
  });
  assert.ok(pipAt > 2, 'the screen is up before the first figure is made');
  assert.ok(steps > 20, `${steps}`);
  assert.ok(before > 5);
  content.update(1);
  assert.equal(content.lively, false);
  content.dispose();
});

test('a jump and a dance are lively and end', () => {
  const content = createStageScene();
  content.resize(360, 320);
  content.showPip('garden', ['first']);
  settle(content);
  for (const key of [undefined, 'first']) {
    content.dance(key);
    assert.equal(content.lively, true);
    for (let n = 0; n < 150; n++) content.update(DT);
    assert.equal(content.lively, false);
  }
  content.dispose();
});

test('with calm motion nothing flies in, jumps or keeps changing', () => {
  const content = createStageScene();
  content.setCalm(true);
  content.resize(360, 320);
  content.showPip('cave', ['again']);
  settle(content);
  content.dance();
  assert.equal(content.lively, false);
  content.update(DT);
  assert.equal(content.update(DT), false, 'the picture stays as it is');
  content.dispose();
});

test('the jars stand where the page puts them, and only they are shown', () => {
  const content = createStageScene();
  content.resize(360, 320);
  content.showPip('garden', []);
  settle(content);
  const pip = shown(content.scene);
  content.showJars(beside);
  settle(content);
  const jars = shown(content.scene);
  assert.ok(jars.length > 3);
  assert.ok(jars.every((mesh) => !pip.includes(mesh)), 'nothing of the start screen is left');
  content.showPip('garden', []);
  settle(content);
  assert.deepEqual(shown(content.scene), pip, 'and it comes back as it was, made once');
  content.dispose();
});

test('leaving for another screen halfway loses nothing', () => {
  const content = createStageScene();
  content.resize(360, 320);
  content.showPip('garden', ['first']);
  for (let n = 0; n < 8; n++) content.update(DT);
  content.showJars(beside);
  settle(content);
  content.showPip('garden', ['first']);
  settle(content);
  assert.ok(shown(content.scene).length > 5);
  content.dispose();
  assert.deepEqual(shown(content.scene), []);
});

test('jars asked for while the start screen is still being made do not wait for it', () => {
  const alone = createStageScene();
  alone.resize(360, 320);
  alone.showJars(beside);
  const needed = settle(alone);
  alone.dispose();
  const early = createStageScene();
  early.resize(360, 320);
  early.showPip('garden', ['first']);
  early.update(DT);
  early.showJars(beside);
  assert.equal(settle(early), needed);
  early.showPip('garden', ['first']);
  settle(early);
  assert.ok(shown(early.scene).length > 5, 'and the start screen is finished when it is back');
  early.dispose();
});
