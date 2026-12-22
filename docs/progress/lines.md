# The new look of the lines

**Status: done in `src/render/lines/`.** The board still has to pass the time, the ground and the quality (below).

Not a package of the plan: the owner asked for nicer lines with ends that are not cut off straight, and chose the light ribbon out of four styles. F1 handed over `src/render/lines/`. What it looks like: `docs/design.md` section 9. Why: `docs/research/lines.md`.

## How it was checked

| What | How |
| --- | --- |
| Still two meshes, filled without new buffers, four full lines under 2 ms | `tests/render/lines/lines.test.js` |
| Calls and triangles | `tests/render/figures/budget.test.js`: everything flat still takes 5 calls of the 10, now with 12,436 triangles |
| Each line carries its light's shape; steps count the real way; both ends are round whichever way a line runs; a later line and a later part lie on top; bends do not fold; Battery saver has no glow; calm motion stands still | `tests/render/lines/lines.test.js`, one test each |
| How it looks | Chromium at 375x667 and 1024x768: garden, snow, red roofs, pale clouds, cave, greyscale, Battery saver, and a level with four lights in flight. Also hairpins, square corners, loops and a shivering line |

## How the board uses it

`set`, `rest`, `group` and `dispose` are unchanged. New, and all optional:
- `lines.setGround(place.glow)` at every new place, beside `cast.setGround`.
- `lines.setPreset(preset)` at the start and when the quality changes. Battery saver leaves out the glow.
- `lines.update(seconds, { calm, flight, s })` once for every picture. Pass `flight` only while the lights really fly; the line then lights up behind each firefly.

## Changes needed in files of others

- **B1:** make those three calls in `render/scene/BoardScene.js`. Tried there, and it works.

## What was not checked

- No real iPad or iPhone, no Safari, no child. Frames per second on an iPad Air 2 are open.
- A line that turns back on itself at a very sharp angle can still show a hairline in its glow.

## For the other Pip games

Neither has drawn lines. What does carry over: rounding whole numbers in a shader, and writing flat, see-through things in the order they are painted instead of giving each its own depth.
