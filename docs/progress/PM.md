# PM: Pip moves like something alive

Status: done

Pip is the same fox with more in him: 21 bones, arms and tail that bend, lids, cheeks and a mouth that move, springs instead of fixed poses, real leaps, blinking, eyes that lead the head, and small things he does while he waits. The fox files (`pipModel.js`, `gestures.js`, `motion.js`, `Pip.js`, their test) are the same as in the other Pip games; `poses.js` is gone.

## What this game adds

- **He looks along** (`render/scene/host.js`): at the light under the finger, else at a hand on the board (his own try, a lesson, help), else for six seconds at the lantern or sleeper a hint names, and he points there with the paw on that side.
- **His mouth moves** when he says something.
- **Made in small steps** (`render/pip/ahead.js`), behind the start screen and in `board.prepare()`. A tap that does not wait gets the rest in one go.
- The start screen's leap lasts 1 s, so that he is down again before it ends.
- A mood is no longer ended by the clock of the mood before it: a `point` soon after an `oops` used to go straight back to idle.

## How it was checked

| What | How |
| --- | --- |
| The fox | `tests/render/pip/pip.test.js`, ten tests |
| Looking, hints, moods, steps | `tests/render/scene/gaze.test.js` |
| Start screen, level, hint, cheer | Chromium, 375x667 and 1024x768, and a filmed level looked at frame by frame |
| Nothing stutters more than before | Chromium six times slower, long tasks of the first 20 s of the start screen, three runs each: the longest was about 480 ms before and about 280 ms now |
| The rest | `npm run verify` and `npm run e2e` |

## Lessons

"Draw only what moves": the board and the start screen ask `busy`, so only a leap, the start of a pose and a calm fade take every frame. "No touch is lost" and calm motion are unchanged; in calm motion he only fades from pose to pose.

## Not checked

- A real iPad or phone, Safari 15 by eye (only the lint), a child.
- Frames a second on an old device. Pip has about 3,200 triangles on Balanced, against 2,900 before, in the same draw calls.
- The longest stall of about 280 ms on the slowed processor is not Pip's steps; it was not looked into.
- How the movements and his looking read to a child.

## Changes needed in files of others

None.

## For the other Pip games

`look` fed with a spot before and above him, not the spot on the ground, keeps his face in view while he looks at a board behind him. `ahead.js` helps any screen that may not stall. Where a mood ends on a timer, check that a newer mood is not ended by it.
