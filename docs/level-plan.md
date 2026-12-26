# Level plan: 200 levels

Written on 2026-12-22. Why it looks like this: [research/levels.md](research/levels.md). The rules of every idea: [design.md](design.md) sections 3 and 4. The packages that make the levels: [plan.md](plan.md).

There is a draft for every place: [`reference/level-drafts.json`](reference/level-drafts.json), in the form of `Level` in `src/contracts.js`, with plans that pass the strict check. The extra field `draft` holds the ideas, the tries of a simulated child, and what is wrong with it. **A program chose the drafts. Nobody has looked at them.** Levels 11 to 200 are built and do not use their drafts ([progress/L1.md](progress/L1.md), [L2.md](progress/L2.md), [L3.md](progress/L3.md), [L4.md](progress/L4.md), [L5.md](progress/L5.md)).

## 1. Twenty parts of ten levels

A part is ten levels in one place, in one file: `src/levels/part-01.js` to `part-20.js`. When all ten are solved, that part of the night map stays lit.

| Part | Levels | Place | New | Ideas, used in turn |
| --- | --- | --- | --- | --- |
| 1 | 1-10 | Garden | Arriving together | none. **Levels, roles and order come from [onboarding.md](onboarding.md) section 2, not from the drafts** |
| 2 | 11-20 | Garden | Limited light, three lanterns | none |
| 3 | 21-30 | Pond | Two of one colour | twins |
| 4 | 31-40 | Pond | Hedgehog | hedgehog |
| 5 | 41-50 | Pond | | twins; hedgehog; none |
| 6 | 51-60 | Mushroom wood | Sleepyhead | sleepyhead; once with hedgehog |
| 7 | 61-70 | Mushroom wood | | sleepyhead; hedgehog; twins |
| 8 | 71-80 | Beach | Mirror | mirror; once with sleepyhead |
| 9 | 81-90 | Beach | Three colours | three; three + twins; three + hedgehog |
| 10 | 91-100 | Beach | | mirror; three + sleepyhead; twins; once three + mirror |
| 11 | 101-110 | Snow | Old firefly | round |
| 12 | 111-120 | Snow | | round + twins; sleepyhead + three; mirror + sleepyhead |
| 13 | 121-130 | Roofs | In turn | turn |
| 14 | 131-140 | Roofs | | turn; round + sleepyhead; mirror |
| 15 | 141-150 | Roofs | Colour flower | flower |
| 16 | 151-160 | Crystal cave | Fences | apart; once with three; turn (155, 158) |
| 17 | 161-170 | Crystal cave | | round; mirror; mirror + turn; flower; hedgehog + round; apart + round (163); apart + hedgehog (169) |
| 18 | 171-180 | Clouds | Ticklish lights | ticklish; once with flower and once with round; flower (175, 178) |
| 19 | 181-190 | Clouds | | turn; mirror; mirror + round; three + turn; apart + twins (183); ticklish + sleepyhead (186); ticklish + three (189) |
| 20 | 191-200 | Clouds | | twins; round; mirror; mirror + three; hedgehog + sleepyhead; flower + round; apart + hedgehog (193); ticklish + hedgehog (196); ticklish + round (199) |

`twins` is two of one colour, `round` the old firefly, `turn` the lanterns that light in turn. Not together: twins with hedgehog, mirror, sleepyhead or turn, and hedgehog with mirror. Fences (`apart`) and ticklish lights (`ticklish`) are never in one level, and fences not with the mirror or limited light. At most two ideas in one level, besides limited light.

**The first level of a part with something new** follows [onboarding.md](onboarding.md) section 6: at most two lights to think about, no other new thing, and a `lesson` with `demo`, in which Pip's lines go wrong in exactly the way that shows the rule. Levels 11, 31 and 141 have an example there. The drafts for these places have no lesson yet, and some have three lights.

Two ideas come late: lines that may not cross in part 16 and lights that giggle when they bump in part 18 ([crossing-and-bumping.md](crossing-and-bumping.md), with the order within those two parts in section 3). Two older levels stay in each of the two as breathers. Parts 17, 19 and 20 live from combinations.

**If an idea is taken out** after the child test, its levels go to twins and hedgehog in the first half, and to turn and flower in the second. The part keeps its number and its place.

## 2. The ten levels of a part

Two rhythms take turns, so that a child does not feel a pattern. Odd parts use A, even parts B.

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | show | use | twist | breather | stretch | sly | breather | mix | peak | feast |
| B | show | use | sly | stretch | breather | twist | mix | breather | peak | feast |

"Tries" is how often a simulated child flies before it solves the level (`reference/level-study/child.mjs`). It grows in small steps from part 1 to part 20. It says which level is harder than another, not how often a real child tries.

| Role | What it is for | Lights | Lanterns | Tries, part 1 | Tries, part 20 |
| --- | --- | --- | --- | --- | --- |
| Show | The new or returning idea, alone. Cannot really go wrong | 2-3 | 1-2 | 1 | 1 |
| Use | The same idea, with one possible mistake | 2-3 | 1-2 | 1-2.2 | 1-2.2 |
| Twist | The idea with something from before | 2-4 | 2-3 | 1.6-3 | 1.6-5.2 |
| Breather | Lighter | 2-3 | 2-3 | 1-2.2 | 1-2.2 |
| Stretch | A larger puzzle | 2-4 | 2-3 | 1.8-3.2 | 1.8-5.8 |
| Sly | Small, but the first plan you think of fails | 2-4 | 2-3 | 1.8-3.4 | 1.8-6.2 |
| Mix | Two ideas together | 2-4 | 2-3 | 1.8-3.2 | 1.8-5.8 |
| Peak | The hardest of the ten | 2-4 | 2-4 | 2.6-4.2 | 5-8.2 |
| Feast | Looks full, is easy | 2-4 | 2-4 | 1-2.2 | 1-2.2 |

- Parts 1 and 2 may stay under the lower limits.
- In *sly* and *peak* levels from part 3 on, "everybody takes the nearest lantern first, with a longer line if needed" fails. The mirror is excepted: its thinking is about left and right.
- Never three thinking levels in a row (stretch, sly, mix, peak, twist) in play. The rhythms take care of that.
- `dots` follows from the tries: 1 up to 1.5, 2 up to 3.5, 3 above. In the drafts that gives 91, 62 and 47 levels. The check only notes a level whose dots do not match.
- Limited light is one length for all lights, the plan plus 25% (level 11 takes its length from [onboarding.md](onboarding.md) section 6). It is in a level only when it makes a wrong plan fail. In the drafts that is in 82 levels, never before 11.

## 3. When a level is good enough

`npm run levels check` refuses a level unless:

1. **It holds strictly.** The plan solves it with a reach of 0.75 and a window of 1 step, and nobody waits more than 0.6. The game itself plays with 1.0 and 2.
2. **The finger does not decide.** Of 12 drawings with a shaky finger at least 11 win, in the rules as played.
3. **Every light is needed.** Without any one light, no plan works.
4. **Its idea is needed.** The idea is part of every plan that works, or it makes at least one tempting plan fail.
5. **It is in the ranges of its role** (section 2).
6. **It is not too alike.** Ten things a child could notice make a card (lights, lanterns, ideas, who visits how many, bushes and hedges, where lights start, steps away from the first plan, how many plans work, why others fail, symmetry). Refused: eight or more the same within eight levels, all ten the same anywhere, or nearly the same picture (average distance under 0.6 after mirroring).
7. **It fits.** At most 4 lights, 4 lanterns, 6 bushes or hedges, 1 hedgehog, 1 flower. Lights and lanterns stay 0.45 from the edge, and lanterns 1.9 apart, so that no two overlap.

**Somebody looks at every level**, in the picture of `npm run levels show 37` and in the game:
- Is the plan calm to look at, without needless crossings?
- Does the board have a shape or a joke, or is it only a heap of things?
- Can you say in one sentence what is special? That sentence is the comment above the level. If it is the same as for a level nearby, take another board.
- Is something under Pip, or under the bubble on a phone?

A draft that fails is moved, adjusted by hand, or replaced with `npm run levels find`. The check itself refuses 17 drafts (`npm run levels check -- --drafts` says why): 13, 28, 32, 34, 40, 48, 62, 65, 89, 114, 119, 120, 143, 145, 146, 169 and 177. Look first at:
- 28, 119, 143: too much like another draft. Make them again. (3 and 9 were listed here too; they are in part 1, which comes from onboarding.md.)
- 32, 34, 40, 48, 62, 65, 83, 89, 130, 146, 189, 196: a shaky finger wins less than 90% in our second model.
- 89, 119, 149, 159, 169, 179, 193: one simulated child in ten needs 12 tries or more. Keep at most half of them, and make sure that the help solves it in three steps.

**Exceptions for teaching.** Levels with `idea: 'together'` may have a plan with a detour of up to 6.5 steps, room to draw a figure. In part 1 the ranges of the roles do not count, and "nearest first fails" counts only in levels 7 and 9. A `demo` has to fail with the miss it is meant to show. The two levels of part 1 that teach together are not compared for likeness, and a level that teaches (part 1, or with a `demo`) is refused for likeness only for its picture. A level with a `demo` may take 2.2 tries where its role allows fewer. The other tests of [onboarding.md](onboarding.md) section 7 belong to package ON.

**How the check measures** (`tools/levels/`):
- Waiting (rule 1) is measured twice. Over the shortest ways it is at most 0.6. The drawn lines of the plan may be at most 1.2 longer than those ways, because a bend that does the waiting is never exact.
- Tries come from 40 simulated runs. A level is refused only when they are outside its range by more than chance explains (twice the standard error).
- "Nearest first fails": in *sly* and *peak* with longer lines where needed, in levels 7 and 9 with the straight ways.
- Rule 7 also wants nothing in a bush or hedge, and every light at least 1 from the lanterns and the other lights.
- In a part file, the first level of a part with something new needs a `lesson` with `demo`. For fences and ticklish lights only once the level there has them.
- **Fences and ticklish lights** (`apart`, `ticklish`; [crossing-and-bumping.md](crossing-and-bumping.md)). Never both, fences with neither the mirror nor limited light.
  - With fences no two lines of the plan cross, and more than 1.0 from a lantern they stay 0.4 apart. The shaky finger draws in the game itself, one line after another. Pip's own try ends against a fence. Waiting is measured on the drawn lines only, against the way around the other lines.
  - With ticklish lights the plan has no bump at 0.8, or 1.1 near a lantern or a bed (the strict flight). Pip's own try ends in giggles.
  - Rule 4: a plan that a child would think of, drawn straight, crosses or bumps. The simulated child counts a plan that cannot be drawn as one that fails, and a bump that a small bend avoids as one flight more.
  - A given line is not measured for waiting, and the first level of each may make a long way round, as with "together".
  - `find` keeps only boards whose first plan meets a fence or ends in giggles, except for a feast. The 24 places ask for their idea by themselves.

**The commands.** Flags go after `--`.

| Command | What it does |
| --- | --- |
| `npm run levels check` | Every `src/levels/part-NN.js`, live or not. Such a file is `export const LEVELS = [...]`, its ten levels in order |
| `npm run levels show 41-50` | A picture with the plan (`--draft` the draft, `--bare` without the plan), written outside the repository, and what the solver knows |
| `npm run levels draft 37` | The draft as level data |
| `npm run levels find 37 -- --count 20` | Boards for that place; `--seed` for other ones. `show found.mjs --pick 3` shows one of them (the command prints the file name) |

## 4. Going live

- **In order, without a gap.** `src/levels/index.js` holds only parts that are complete and whose ideas are in the game. The map shows only those parts.
- **A level number never changes its level** once it is online. Levels that are not in `index.js` yet may still change. One exception: on 2026-12-26 the owner chose to replace 24 levels of parts 16 to 20 with the two late ideas. Solved levels stay solved, and a level left half way that has changed starts afresh.
- Parts can be drawn long before their ideas are in the game, because the rules and the tool know all ideas.
- All twenty parts are live. The card after the last level says that the whole night glows, and offers the map. (The card that was to say that more night is coming, while parts were still missing, was not built.)

## 5. Tests that grow with the levels

- **Every level**, on every push, without a browser: the seven rules above, and the plan played through the real board without a screen.
- **In the browser, on every push:** levels 1 to 10, and from every other part *show*, *peak* and *feast*, by drawing the plan with a real pointer, and a fence and a bump with a finger, upright and on its side (`tests/e2e/ideas.e2e.mjs`). In parallel parts.
- **In the browser, all of them:** by hand (`tests/e2e/every-level.hand.mjs`), and before a new block of parts goes live.
