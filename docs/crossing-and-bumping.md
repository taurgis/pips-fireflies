# Two ideas for later levels: fences and ticklish lights

Design of 2026-12-26. **Status: the rules, the look, the words and the sounds are in the game (package P1, [report](progress/crossing-P1.md)); the level tools know them (package P2, [report](progress/crossing-P2.md)), twelve levels use fences (package P3, [report](progress/crossing-P3.md)) and twelve use ticklish lights (package P4, [report](progress/crossing-P4.md)), and they are in the game since package P5 ([report](progress/crossing-P5.md)). The owner chose on the same day where they go (section 3).** Why it looks like this: [research/crossing-and-bumping.md](research/crossing-and-bumping.md). Ten levels that worked in the trial: [`reference/apart-ticklish/levels.js`](reference/apart-ticklish/levels.js).

Asked by the owner: only in later levels, lights that bump giggle and the child draws again, and other levels where lines may not cross at all.

## 1. Fences (`level.apart`)

**Rule.** The line of every other light is a fence for the line being drawn. It slides along it and never crosses. The round of the old firefly is a fence too (added in P1).
- Within 1.0 of a lantern the fence is open. Lines may meet and cross there.
- A line may cross itself: a loop is a way to wait.
- A light without a line has a small fence around its bed.
- No limited light and no mirror in these levels. A mirrored line goes over its friend's in the middle of the board (P1).

**What a child sees.** Both sides of every line have cream rails on little posts, which stop at the lanterns like an open gate. When the finger is on the other side of a fence, the tip of the line gets a white circle, the light whose fence it is calls with a ring, and there is one soft wooden tap. If the finger lifts there without reaching a lantern, Pip says **Vlieg om het hekje van Blauw.** · *Fly around Blue's fence.*

**There is no new miss.** What cannot be drawn cannot go wrong. If somebody else's line is in the way, the child draws that one again.

**Pip's own try.** Blue's line lies across the board. Pip draws Yellow straight at it and gets no further. Then the pale line goes around, and the child draws it: **Over een hekje kan niet. Vlieg met Geel eromheen.**

**Help.** Step 2 takes away the child's lines that cross the pale one, or it could not be drawn over.

## 2. Ticklish lights (`level.ticklish`)

**Rule.** Two lights closer than 0.5 at the same moment bump, and the flight stops there. For a reflection its friend is asked to be drawn again (P1). After a level is left and opened again, or the page is dropped, Go is ready and they may giggle once more. Not when both are within 1.3 of the same lantern or the bed of a sleepyhead: there they sit still. The strict check of a level uses 0.8 and 1.1.

**What a child sees.** All lights in these levels wear a white woolly collar. When two bump they turn to the child side by side, laugh with their eyes shut, hop and roll, with little stars and a giggle. In the calm version only the eyes and the stars. Then their two lines turn pale, both lights call, and Pip says **Hihi, dat kietelt! Teken Geel of Blauw opnieuw.** · *Hee hee, that tickles! Draw Yellow or Blue again.*

**The child draws again.** Go waits until one of the two has a new line. The other line comes back by itself. All other lines stay. Step back to the two lines that bumped does not make Go ready.

**Before it happens.** While a line is drawn, the other lights fly along. Two that would bump giggle there and then, so a child can see it coming.

**Pip's own try.** Two straight lines that cross in the middle, both as long. They bump. One of them takes a longer way, or a way around.

## 3. Where they come

Never in levels 1 to 10, and never both in one level.

**Chosen by the owner on 2026-12-26:** fences new in part 16 (level 151, crystal cave), ticklish lights new in part 18 (level 171, clouds). They replace 24 levels. The number of levels stays 200.

| Part | Fences | Ticklish lights | Stay as they are |
| --- | --- | --- | --- |
| 16 | 151, 152, 153, 154, 156, 157, 159, 160 | | 155, 158 |
| 17 | 163, 169 | | the other eight |
| 18 | | 171, 172, 173, 174, 176, 177, 179, 180 | 175, 178 |
| 19 | 183 | 186, 189 | the other seven |
| 20 | 193 | 196, 199 | the other seven |

Why there:
- Nothing new comes after level 141, so the last 50 levels need it most. They have the most combinations too: the pairs that make room here still come back in parts 17, 19 and 20.
- Before that a new idea comes at 101, 121 and 141. Another one in between gives a child no time to use the last.
- Fences first: they are easier (research, section 1).
- Two old levels in each new part are breathers.

**Within the part.** The rhythm B of level-plan.md section 2, tightened:

| | Fences, part 16 | Ticklish, part 18 |
| --- | --- | --- |
| Show | One given line across the board, one light to draw | Two lights, one lantern, straight lines bump |
| Use | Three lights, two lanterns, no combination | Four lights, two lanterns, two pairs that cross |
| Sly | The nearest lantern first locks somebody in | The first plan bumps, and a longer line bumps with a third |
| Stretch | Four lights, two or three lanterns | Three lanterns |
| Twist | With one stone or hedge that makes a gate | With one stone or hedge |
| Mix | With twins or three colours | With three colours or a flower |
| Peak | Four lights; the order in which you draw matters | Four lights, three lanterns |
| Feast | Looks like a maze, every line fits by itself | Looks full, nobody comes near |

**The other places we looked at.** From level 61 and 111: more children meet them, but new things then come in three or four parts in a row. As levels 201 to 220: nothing changes, but few children come that far, and the night map needs two more parts. Not chosen.

**What happens to a child that is already there.** Solved levels stay solved. A level left half way that has changed starts afresh (`core/session/saved.js`). This is an exception to "a level number never changes its level", chosen for these 24.

## 4. Packages

One conversation per package, in this order. P3 and P4 may run side by side. Every package starts from the newest `main` and is a small pull request of its own. **P1 to P4 change nothing a child sees. P5 does.** Each one reads this page, the research, [how-to.md](how-to.md) and [CLAUDE.md](../CLAUDE.md).

### P1 Rules, look, words and sound to `main`
**Start from** the commit "trial: lines that may not cross, and ticklish lights". It passes lint, types, dead code and all unit tests.
**Do.**
- Bring it to the newest `main`. Read it with fresh eyes; keep files under 400 lines (`contracts.js`, `app/game.js` and `app/pip-shows.js` are at the edge, so split where a next line would not fit).
- Fences with the mirror and the old firefly were never tried: `reference/apart-ticklish/fuzz.mjs` leaves them out. Try them. If they do not work without trouble, they become clashes in P2.
- Tests for `core/flight/bumps.js` (bump on the way, still at a lantern, still at a bed, the strict distances), for `session.ready` after a bump (redraw one, step back, reload in between), and for the words with and without a light the child cannot draw.
- `design.md` sections 3, 4 and 5 (the row `bump` in the table of misses), `architecture.md`, `onboarding.md` section 6 (two rows and two example levels).

**Done when.** `npm run verify` and `npm run e2e` are green. A picture of a fence, a blocked tip, a bump and the pale lines, at 375x667 and 1024x768, in colour and in grey. The 200 levels play as before (`every-level.hand.mjs`). A line under the finger stays within the budget of `architecture.md` section 4 on the fullest board with four lines.

### P2 Level tools
**Files.** `tools/levels/{ideas,format,describe,fits,thinking,flights,calm,child,boards,candidate,picture}.js`, and their tests.
**Do.**
- `ideas.js`: `FIRST_PART` apart 16 and ticklish 18, `HAS`, `DEMO_MISS` ticklish `bump`. Fences have no miss, so `needsLesson` wants a demo whose line ends against a fence instead. `CLASH`: apart with ticklish, and what P1 found. Apart with `light` is a fault too.
- `check`: with `apart`, no two lines of the plan cross more than 1.0 from a lantern, and they stay 0.4 apart there. With `ticklish`, no bump at touch 0.8 and still 1.1. The shaky finger draws through the real session, so that fences and bumps count.
- Rule 4 (the idea is needed): without the idea, at least one plan that a child would think of works, and with it that plan crosses or bumps. As for the hedgehog in `thinking.js`.
- The simulated child knows both, for the number of tries. `reference/apart-ticklish/child.mjs` shows one way.
- `find` makes boards for both. Random boards bite by themselves in about half of the cases, so keep those where the first plan fails.

**Done when.** Each new fault has a test with a level that has it. The ten trial levels go through the check, or the report says why one does not. The 200 levels pass as before. `npm run levels find 153 -- --count 5` gives five boards within a minute.

### P3 Fences: part 16, and 163, 169, 183, 193
### P4 Ticklish lights: part 18, and 186, 189, 196, 199
**Files.** `src/levels/part-16.js` to `part-20.js`. P3 and P4 share parts 19 and 20: each touches only its own levels.
**Do.** Section 3 is the brief. Start from `reference/apart-ticklish/levels.js`, but give the boards other numbers and shapes where they are too alike. Look at every board in `levels show` and play it. One sentence above each level. The first level has the lesson with demo; the second and third may have a `lesson` without one, for the help. Level 199 has limited light now; it may keep it.
**Until P5** the new levels wait on the branch of the package, because `main` is live.
**Done when.** `npm run levels check` passes for all 200. A table with number, ideas, tries, dots and the sentence, with the boards shown in the conversation. Not two bumps or two fences in a row that ask the same thought.

### P5 Going live
**Needs.** P1 to P4, and the owner's yes on a playable copy of parts 16 to 20.
**Do.** Bring P3 and P4 together. Browser tests: a fence that stops a finger, a bump and the redraw, both upright and on its side. All 200 levels in the browser. `level-plan.md` (the table, the clashes, the exception of section 3 above), `playtest.md` (two rows for each idea), the status line of this page. The words in 16 languages against the shared glossary. A save from before with 151 to 200 solved, and one left half way in 153.
**Done when.** Green on `main`, published, and looked at there.

## 5. What to watch when a child plays

| Watch | It landed | It did not |
| --- | --- | --- |
| Against a fence for the first time | Follows it with the finger, or lifts and goes around | Pushes on, or thinks the game is stuck |
| Somebody else's line is in the way | Draws that one again | Wipes everything |
| After the first bump | Laughs, and draws one line again | Taps Go again and does not see the pale lines |
| Third ticklish level | Looks at the others while drawing | Is surprised by every bump |

## 6. Not checked

A phone or an iPad, a child, the giggle by ear, and the words by people who speak them.
