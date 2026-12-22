# ON: The first levels and the coach

**Status: done**, for the files of ON. The game does not show it yet: `app/` and `levels/index.js` are D1's, and what D1 has to connect is listed under "Changes needed".

Built: levels 1 to 10 (`levels/part-01.js`), the coach and Pip's words (`ui/play/coach*.js`), the form in which each new idea adds its own words (`ui/play/ideas/`), the picture of a miss (`render/scene/miss.js`) and Pip's demonstration (`render/scene/teach.js`). `docs/architecture.md` describes the two forms.

## Done when

| Line | How it was checked |
| --- | --- |
| `npm run levels check` passes for part 1 | It does, for all 50 levels there are |
| Every line of onboarding.md section 7 has a test | `tests/levels/onboarding.test.js` (what each level teaches, the pale line), `tests/render/scene/miss.test.js` (the picture), `tests/ui/play/coach.test.js` (every row of the table of section 5) and `coach-words.test.js` (word limits, hedgehog). The colour flower has no level yet: its words are tested, its first level is tested as soon as one exists |
| A test for each kind of miss: the picture comes first and points at the right lantern | `miss.test.js`: late, alone, light ran out, hedgehog woke, sleeper left in bed, out of turn. Each asserts that the miss is still being shown half way through the hold. The game waits for that before Pip speaks |
| A child that succeeds hears less, a stuck child gets the next step, a pale line never counts | `coach.test.js` and `onboarding.test.js` |
| At most six words, twelve after a miss, Dutch and English | `coach-words.test.js`, over the coach's messages and those of every idea |
| Levels 1 to 3 can be understood with sound off and nothing read | See below. It is a judgement from screenshots, not something a child has shown |

## Levels 1 to 3 without words

Screenshots were taken with Pip's bubble hidden, at 375x667 and 1024x768, and are not kept in the repository.

- **Level 1.** Blue already has a line to the one lantern, whose label shows a star and a drop. A hand stands on Yellow, the only light with a ring. After the drag both lights leave together, arrive together and the lantern burns. There is nothing else to do.
- **Level 2.** Two lights with rings, one lantern with their two shapes. When both lines are there, Go glows and pulses. Again both arrive together.
- **Level 3.** The ghost hand draws two straight lines. Yellow arrives first, the lantern shows a full star and an empty drop and a ring that shrinks. A white circle holds Blue where it was at that moment, and the white stretch is what it still had to fly. Then everybody goes home, the circle and the white stretch stay, and Yellow pulses. The gap is visible as a length.

What the pictures can not show is whether a child of seven reads the white stretch as "Yellow needs that much more way". That is the first question for the child test (onboarding.md section 8).

## Lessons for ON

| Lesson | How it is met |
| --- | --- |
| Help in steps, never the solution first | A first miss gets the picture and one line. Then a lantern to think about, then one pale line, and all lines only after a tap on Pip |
| A tap on Pip always helps | It gives the next step at once. Before there is any help on a new level it repeats his line |
| Show what went wrong before saying it | The flight goes back to the moment and holds there; the words come after it |

## Choices a reader of the code might miss

- Levels 7 and 10 differ from the first version of onboarding.md, which is corrected. The checker refused both.
- The line in Pip's bubble is cleared when a line on the board changes, not when a finger comes down.
- Silence counts only when nothing else happens. Before a child's first line it brings a hand, never an answer.
- Levels 12 to 20 have no `lesson`. The count of help takes the newest piece a level uses.

## Not checked

- No child, no phone, tablet or Safari. An iPad Air 2 was not measured.
- Sound and reading aloud were not listened to. Nobody else has read the Dutch or English lines.
- The times (2.6 to 3 seconds of holding, the silences) were not judged by eye at real speed: the test browser draws slowly.
- The screenshots were taken with D1's connections made locally. `npm run e2e` was not run: nothing in `app/` changed in what was pushed.

## Changes needed in files of others

**D1** (`app/game.js`, `levels/index.js`, the smoke test):

1. Serve `part-01.js` as the levels, and adapt the smoke test that expects the stub level.
2. `onHelp` returns the whole help of `session.help()`. From step 2 call `board.miss(null)`, then `board.help(help)` and refresh the screen.
3. Pass `paths` (the session's lines), `onNudge(fly)` (calls `board.teach({ idea, hand: fly })`), and `known` and `onKnown` from the help numbers in the save.
4. On a level with `lesson.demo` that is not solved: `await board.teach(lesson)`, then fly `session.demo()`, show its miss and call `ui.missed(miss, 0)`. Do not refresh the screen between the drawing and the flight. A level with `lesson.hand` calls `board.teach(lesson)`. Cancelling a level calls `board.teach(null)`.
5. A level with `lesson.auto` flies as soon as `goesByItself(level, paths)` (`ui/play/coach-lines.js`) is true.
6. A tap during the demonstration or a held miss calls `board.skip()` and does not cancel: `ui.missed` still has to be called.

**B1** (`render/scene/help.js`) and D1: the pale line of help step 2 disappears once the child's own line has two points, and cancelling at finger down removes it. The child is asked to draw over it, so it should stay while that light is drawn.

**C1** (`core/session.js`): the given line of level 1 can be redrawn. It does no harm.

## What would also suit the other Pip games

Pip makes the first mistake with a new rule and the child mends one line, so the first miss is never the child's. After a miss, show the moment it went wrong before any words.
