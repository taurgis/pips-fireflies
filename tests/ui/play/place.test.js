/** Where the bubble and the card go, so that the board stays in view. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bubbleSpot, cardSpot, LIGHT_ROOM, pipHalf, pipSpot, sideways } from '../../../src/ui/play/place.js';

const phone = { pip: { x: 40, y: 508 }, width: 375, height: 667, sides: false, leftHanded: false, tablet: false, rtl: false, floor: 593 };
const onItsSide = { ...phone, pip: { x: 224, y: 340 }, width: 667, height: 375, sides: true, floor: 375 };

test('the bubble stands beside Pip and starts below the board', () => {
  const spot = bubbleSpot({ ...phone, measure: () => 60 });
  assert.equal(spot.left, 40 + pipHalf(false));
  assert.equal(spot.top, 508 - 12);
  assert.ok(spot.left + spot.maxWidth <= 375 - 8);
});

test('a line a little too high comes up a bit, and stays beside Pip', () => {
  const spot = bubbleSpot({ ...phone, measure: () => 100 });
  assert.equal(spot.top, 593 - 4 - 100);
  assert.equal(spot.left, 40 + pipHalf(false));
});

test('a line too long for that stands at the top, beside Home', () => {
  const spot = bubbleSpot({ ...phone, measure: () => 120 });
  assert.deepEqual([spot.top, spot.left, spot.right], [8, 72, 8]);
  const arabic = bubbleSpot({ ...phone, rtl: true, measure: () => 120 });
  assert.deepEqual([arabic.left, arabic.right], [8, 72]);
});

test('without a place for Pip, or without room beside him, it stands at the top', () => {
  assert.equal(bubbleSpot({ ...phone, pip: null, measure: () => 40 }).top, 8);
  assert.equal(bubbleSpot({ ...phone, pip: { x: 190, y: 508 }, measure: () => 40 }).top, 8);
});

test('on a phone on its side the bubble stands in the column without buttons', () => {
  const right = bubbleSpot({ ...onItsSide, measure: () => 80 });
  assert.equal(right.left, 8);
  assert.ok(right.left + right.maxWidth <= 224 - pipHalf(false), 'it stops before Pip');
  assert.equal(right.top, 375 - 8 - 80);
  const left = bubbleSpot({ ...onItsSide, leftHanded: true, measure: () => 80 });
  assert.deepEqual([left.left, left.right], [null, 8]);
  assert.ok(left.maxWidth >= 170);
});

test('too narrow beside Pip, the column bubble is wider and stands above him', () => {
  const small = { ...onItsSide, pip: { x: 186, y: 296 }, width: 568, height: 320, floor: 320 };
  const spot = bubbleSpot({ ...small, measure: () => 90 });
  assert.equal(spot.maxWidth, 170);
  assert.equal(spot.stacked, true);
  assert.ok(spot.top + 90 <= 296 - 32, 'it ends above his ears');
});

test('nothing stands under the notch', () => {
  const safe = { top: 0, right: 59, bottom: 21, left: 59 };
  const wide = { ...onItsSide, pip: { x: 311, y: 373 }, width: 874, height: 402, floor: 402, safe };
  assert.equal(bubbleSpot({ ...wide, measure: () => 80 }).left, 59);
  assert.equal(bubbleSpot({ ...wide, leftHanded: true, measure: () => 80 }).right, 59);
  assert.equal(cardSpot({ pip: wide.pip, width: 874, height: 402, leftHanded: false, tablet: false, safe }).right, 59);
  assert.equal(cardSpot({ pip: wide.pip, width: 874, height: 402, leftHanded: true, tablet: false, safe }).left, 59);
  assert.equal(pipSpot({ pip: { x: 40, y: 300 }, width: 874, height: 402, tablet: false, safe }).x, 59 + 36);
});

test('the sign stands beside Pip where the buttons would hide it', () => {
  const at = { pip: { x: 62, y: 431 }, width: 375, height: 553, tablet: false };
  assert.deepEqual(pipSpot({ ...at, floor: 463 }).sign, { left: -18, top: 2 });
  assert.equal(pipSpot({ ...at, floor: 490 }).sign, null);
  // Not room enough for it below the button: level with the button's lower edge.
  assert.deepEqual(pipSpot({ ...at, floor: 480 }).sign, { left: 0, top: 64 - 2 - 30 });
  // At the edge of the screen there is no room beside him: just above the buttons.
  const edge = pipSpot({ ...at, width: 320, pip: { x: 36, y: 437 }, floor: 475 });
  assert.deepEqual(edge.sign, { left: 2, top: 475 - 30 - 2 - (437 - 20) });
});

test('a card whose buttons would drop to a second row takes the whole width', () => {
  const at = { pip: { x: 40, y: 508 }, width: 375, height: 667, leftHanded: false, tablet: false };
  assert.equal(cardSpot({ ...at, wraps: () => false }).left, 80);
  assert.equal(cardSpot({ ...at, wraps: (spot) => spot.maxWidth < 300 }).left, 8);
});

test('upright the card stands at the lower edge, beside Pip where there is room', () => {
  const at = { pip: { x: 40, y: 508 }, width: 375, height: 667, leftHanded: false, tablet: false };
  assert.deepEqual(cardSpot(at), { left: 80, right: 8, top: null, maxWidth: 287 });
  assert.equal(cardSpot({ ...at, width: 320, pip: { x: 80, y: 430 } }).left, 8, 'too narrow beside him');
  assert.equal(cardSpot({ ...at, pip: null }).left, 8);
});

test('on a wide screen it stands at the side of the board, at the hand’s side', () => {
  const at = { pip: { x: 334, y: 596 }, width: 1024, height: 768, leftHanded: false, tablet: true };
  assert.deepEqual(cardSpot(at), { left: null, right: 8, top: null, maxWidth: 280 });
  assert.deepEqual(cardSpot({ ...at, leftHanded: true }), { left: 8, right: null, top: null, maxWidth: 280 });
  assert.equal(cardSpot({ ...at, width: 667, height: 375, tablet: false }).maxWidth, 196);
});

test('the button over Pip stays wholly on the screen', () => {
  const at = { width: 320, height: 568, tablet: false };
  const spot = (more) => pipSpot({ ...at, ...more });
  assert.deepEqual(spot({ pip: { x: 150, y: 400 } }), { x: 150, y: 400, cut: 0, sign: null });
  // At the lower edge there is no room below the button: the sign stands higher.
  assert.deepEqual(spot({ pip: { x: 20, y: 540 } }), { x: 36, y: 524, cut: 0, sign: { left: 0, top: 32 } });
  assert.deepEqual(spot({ pip: { x: 310, y: 8 } }), { x: 284, y: 20, cut: 0, sign: null });
  assert.deepEqual(spot({ width: 1024, height: 768, tablet: true, pip: { x: 20, y: 760 } }), { x: 52, y: 702, cut: 0, sign: null });
});

test('the button over Pip gives way to a light, and stays large enough to tap', () => {
  const at = { width: 568, height: 320, tablet: false, pip: { x: 186, y: 296 } };
  // The button stands from 256 down to the lower edge.
  assert.equal(pipSpot({ ...at, lights: [{ x: 200, y: 262 }] }).cut, 262 + LIGHT_ROOM - 256);
  assert.equal(pipSpot({ ...at, lights: [{ x: 200, y: 200 }] }).cut, 0, 'high enough above it');
  assert.equal(pipSpot({ ...at, lights: [{ x: 186 + 36 + LIGHT_ROOM, y: 262 }] }).cut, 0, 'far enough beside it');
  assert.equal(pipSpot({ ...at, lights: [{ x: 200, y: 275 }] }).cut, 64 - 44);
});

test('the buttons go to the sides on a phone and a tablet on their side, not on an upright or squarish screen', () => {
  for (const [w, h] of [[667, 375], [1024, 768], [1024, 698], [1180, 820], [1440, 900]]) assert.ok(sideways(w, h), `${w}x${h}`);
  for (const [w, h] of [[375, 667], [320, 568], [768, 1024], [800, 700], [690, 520]]) assert.equal(sideways(w, h), false, `${w}x${h}`);
});

test('on a tablet on its side the bubble stands under the board beside Pip, clear of the buttons', () => {
  const tablet = { ...phone, pip: { x: 300, y: 700 }, width: 1024, height: 768, sides: true, tablet: true, floor: 768 };
  const spot = bubbleSpot({ ...tablet, measure: () => 60 });
  assert.equal(spot.left, 300 + pipHalf(true));
  assert.equal(spot.top, 700 - 12);
  assert.ok(spot.left + spot.maxWidth <= 1024 - 188);
  // It may come up further than on a phone, where the room under the board is.
  assert.equal(bubbleSpot({ ...tablet, measure: () => 100 }).left, 300 + pipHalf(true));
  // Too high for that: it stands in the free column, at the lower edge.
  const high = bubbleSpot({ ...tablet, measure: () => 120 });
  assert.equal(high.left, 8);
  assert.equal(high.top, 768 - 8 - 120);
});
