# Fences and ticklish lights, P1: the rules, look, words and sounds

**Status: done.** No level uses either idea yet, so a child sees nothing of it. The design: [crossing-and-bumping.md](../crossing-and-bumping.md).

## What was added to the trial
- The round of the old firefly is a fence too. The mirror does not go with fences: the level check has to refuse the two together (package P2).
- After a bump of a reflection its friend is asked to be drawn again. When neither of the two can change, Pip asks for another line. Before, that last case would have broken the words after a miss.
- A level that is left and opened again, or a page that was dropped, gives Go back: the lights then giggle once more.
- The types of the sound moved to `src/contracts-sound.js`, because `contracts.js` had passed 400 lines.

## Done when
| Line | How it was checked |
| --- | --- |
| `npm run verify` and `npm run e2e` are green | Both green: the unit tests, and all 103 browser tests |
| A picture of a fence, a blocked tip, a bump and the pale lines, at 375x667 and 1024x768, in colour and in grey | Taken with the trial levels in a throwaway copy, and looked at. In grey the fences, the white circle, the stars and the dashed lines still read |
| The 200 levels play as before | `every-level.hand.mjs`: all 200 solved in the browser |
| A line under the finger stays within the budget | All 16 levels with four drawn lights, drawn along their plans with fences on: half of the steps under 0.3 ms, 99 in 100 under 2.5 ms, drawing and flight together, on the build machine. With one outlier of 10 ms |

## Lessons
No lines of [lessons.md](../lessons.md) name this package. The ones that fit: no file over 400 lines, show what went wrong before saying it (the lights giggle, then Pip speaks), and every document that changed was corrected in the same pull request.

## Not checked
A phone or an iPad, a child, the giggle by ear, the words by people who speak them, and how fast fences are on an old iPad.

## For the other Pip games
Nothing: both ideas belong to lines drawn by a finger.
