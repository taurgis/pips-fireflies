# What keeps 200 levels interesting

Researched and measured on 2026-12-22, before anything was built in the repository. Tools: [`reference/level-study/`](../reference/level-study/README.md). Drafts: [`reference/level-drafts.json`](../reference/level-drafts.json). Examples of the six new ideas: [`reference/ideas/`](../reference/ideas/). What we build from it: [level-plan.md](../level-plan.md).

**How to read this.** *Source* has a link. *Measured* was run here with those tools. *Inferred* is our own conclusion. Web pages were read as a machine summary, so quotes can differ slightly from the original. Reviews show what annoyed some adults. They are not a study, and not about children. "Child" in a measurement always means a simulated one.

## 1. In short

1. Lights, lanterns and bushes alone carry about 20 to 30 levels, not 200. A control with only those three filled 186 of 200 places, and 103 of those levels looked like another one on eight or more of ten points.
2. One trick solves most plain boards: everybody takes the shared lanterns in the same order, the nearest first. New ideas must break that trick or ask for another kind of thinking.
3. Nine ideas do the work. Three are already playable: limited light, hedgehog, colour flower. Six are new: **a lantern that wants two of one colour, a sleeping firefly, a mirror, a three-colour lantern, an old firefly with a fixed round, and numbered lanterns.** **All six chosen by the owner on 2026-12-22.**
4. With them all 200 places could be filled. 19 levels resemble another on eight or more points; five drafts must be made again.
5. Half of all levels stay easy, to the end. The hardest of each ten climbs from about four to about six tries. No thinking level can be solved by "nearest first, and draw a longer line", except one.
6. The finger never decides. The intended plan of the 200 drafts works 98 times out of 100 with a simulated shaky finger on a phone.

## 2. What other games do

| Game | Levels | What keeps it fresh, or not |
| --- | --- | --- |
| [Park Master](https://apps.apple.com/gb/app/park-master/id1481293953) | Endless; a reviewer reached 900 | "You do keep repeating some levels". "All the tracks were back to simplistic ones". [US reviews](https://apps.apple.com/us/app/park-master/id1481293953?see-all=reviews&platform=iphone): of 20 puzzles "maybe only 1 or 2" are challenging. Repeats start [around level 20 to 30](https://justuseapp.com/en/app/1481293953/park-master/reviews) |
| [Draw To Home](https://play.google.com/store/apps/details?id=com.funspace.drawtohome&hl=en_US) | 320 | "Really easy", boring; rated 3.6 |
| [Trainyard](https://media.gdcvault.com/gdc2012/slides/Design%20Track/Rix_Matt_Level_Design_Casestudies.pdf), nearest relative: trains mix colours in time | About 100, plus bonus | One element at a time, a combination counts as a new element, easy ones after hard ones, the last tutorial only near puzzle 70. A [reviewer](https://www.148apps.com/reviews/trainyard) still found the first 40 slow |
| [Railbound](https://en.wikipedia.org/wiki/Railbound) | 150+ | Every world one new mechanic, about ten base puzzles and optional ones. [Criticised](https://www.nintendolife.com/reviews/switch-eshop/railbound) for having mostly one right answer |
| [Cosmic Express](https://saveorquit.com/2017/04/14/review-cosmic-express/) | About 120 | Ten groups with their own mechanic, but "very samey" and "trial and error" to some |
| [Flight Control](https://www.wikiwand.com/en/articles/Flight_Control_(video_game)) | Maps | Variety from maps, wind, and an aircraft you cannot redirect. That last one inspired the old firefly |

**What we took from it**
- One new thing at a time, first alone and easy. A combination of two known things is again something new (Trainyard).
- "A player should never say: I don't know how I did that" (Trainyard). So several plans may work, but luck must not.
- A single strategy that always works kills the rest of the game: ["There's Cheese in Your Game!"](https://www.gamedeveloper.com/design/there-s-cheese-in-your-game-). So we looked for that strategy first (section 4).
- Averages hide the children who get stuck ([SayGames](https://www.pocketgamer.biz/how-saygames-uses-game-analytics-to-balance-difficulty-in-hybrid-puzzle-games/)). So we also look at the unlucky one in ten.
- Up and down, breathers, and twins between levels: already in [`level-variety.md`](https://github.com/taurgis/pips-wind-ups/blob/develop/docs/research/level-variety.md) and [`kids-fun.md`](https://github.com/taurgis/pips-wind-ups/blob/develop/docs/research/kids-fun.md) of Wind-Ups and not repeated here.

Nobody in the reviews we read complained that drawing was imprecise. They complained about ads and sameness.

## 3. What children of about 7 can do

| Finding | What it means here |
| --- | --- |
| Aged 6 to 8 they judge which of two things arrives first mostly by distance, and are weak when speeds differ ([Keshavarz 2010](https://www.staff.uni-mainz.de/oberfeld/downloads/keshavarz_et_al_2010.pdf), 151 children) | Every light flies at one speed. No wind, no slow water |
| The length of a bent path as a sum of parts comes at about 8 ([Learning Trajectories](https://learningtrajectories.org/documents/1580164968393.pdf)) | Never ask for a length. Show dots on the line and let the others fly along |
| From 7 to 10 they follow about 2.8 moving things at once ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC2824025)) | Two or three lights, never more than four |
| Tracing is accurate when slow; following a moving dot goes wrong by about 7 mm slowly and 30 mm fast at 6 to 7 ([Flatters 2014](https://eprints.whiterose.ac.uk/id/eprint/83178/1/Flatters2014ManualControl.pdf), our conversion) | The child draws first and flies later. Never draw against moving things |
| Finger drags fail more often than a stylus at 8 to 9: 12.6% against 9.3% ([FittsFarm](https://www.yorku.ca/mack/interact2019.html)) | Wide margins, and a line can be continued after letting go |
| They plan about two steps ahead (Paz 2014, in Wind-Ups `kids-fun.md`) | Two or three lanterns; four only now and then |

A study of children solving travelling-salesperson puzzles (PLOS ONE 0115292) could not be opened. It would say more about "nearest first".

## 4. What makes a level hard (measured)

A plan says who serves which lantern, in which order. A longer line is a wait. An exact solver tries every plan.

**How often does "nearest lantern first, and a longer line if needed" work?** 400 random boards per size, glow of 1.5 steps:

| Lights / lanterns | 2/2 | 3/2 | 3/3 | 4/3 | 4/4 |
| --- | --- | --- | --- | --- | --- |
| Line as long as you like | 50% | 100% | 74% | 79% | 62% |
| Light for the best plan plus 25% | 50% | 86% | 51% | 56% | 34% |

- Order makes it fail: lights end up waiting for each other for ever. That was the cause in most failing plans of the 200 drafts.
- Limited light helps, but should be **one length for all lights**. A limit per light made more levels hard, but is a second thing to explain. Sharing one limit made 22 of 200 levels easier, so it has to be built in from the start.
- Forbidding longer lines would ask for the most thought, but only 10 to 20% of the bigger boards can then be solved at all, and free drawing is the fun.

**The trick.** "Everybody in the same order, the one nearest to all first" solves 85 to 100% of plain boards. Per idea, played kindly:

| Idea | Trick solves | What it asks | Verdict |
| --- | --- | --- | --- |
| Plain | 99% | Which first? | Start only |
| Two of one colour, in one lantern | 41%, older form | Who goes where? | **In** |
| One, two, three | 74% | Follow a given order | **In** |
| Old firefly | 75% | Adapt to someone else | **In** |
| Sleeping firefly | 75% | Do something first | **In** |
| Hedgehog | 85% | Together here, apart there | **In** |
| Three-colour lantern | 87% | Three at once | **In** |
| Colour flower | 93% | Become another colour | **In**; needed on 16% of random boards |
| Mirror | 98% | Left and right, one line for two | **In**: another kind of thinking, not order |
| Hollow log (short cut) | 90% | | Reserve: needed on 4% |
| Gate that a lantern opens | 100% | | Reserve: 18 of 388 boards usable |
| Resting leaf | 96% | | **Out**: needed on 0 to 2%; a longer line does the same |
| Wind, slow water | 97% | Judge speed | **Out**: also wrong for this age |
| Moving bushes, timers, numbers on lines | not measured | Reflexes or reading | **Out**: series rules |

**A trap we fell into.** "Two yellow fireflies" with ordinary lanterns gave good numbers, until we looked at the drawings: one yellow had nothing to do. When every light had to be needed, none of about 395,000 random boards passed in the 30 places with twins alone or with three colours. A longer line can always do the second one's work. A lantern that asks for **two yellows** solves it. The 41% above is from before that change; afterwards the levels were made on "who goes where", not on beating the trick.

**Pairs that hardly give fair levels:** hedgehog with twins, hedgehog with mirror, numbers with twins, twins with sleeper, mirror with twins.

## 5. The finger must not decide (measured)

150 boards, six drawings each, with a slowly wandering finger on the drawing code of the first sketch:

| Wander on a phone | Glow 1.5, reach 0.75 | Glow 2.0, reach 1.0 |
| --- | --- | --- |
| 3.5 mm | 70% of good plans work | 95% |
| 5.6 mm | | 69% |

So: **test strictly, play kindly.** A plan must fit a glow of 1 and reach 0.75, with at most 0.6 steps of waiting. A wrong plan must still fail with a glow of 2. The rules in `reference/` already play this way.

Then every draft had to pass a second test, in the rules of the first sketch: at least 11 of 12 shaky drawings must work. That caught things the solver had missed: hedgehog plans that just passed failed about half the time, and lines crossed a colour flower by accident. All 200 drafts now pass. Checked again with other random numbers: 98.1% at 3.5 mm (worst level 60%), 91.9% at 5.6 mm (three levels below 60%: 48, 65, 83).

## 6. The plan for 200 levels

Twenty sets of ten, in eight places.

| Place | Levels | New |
| --- | --- | --- |
| 1 Garden | 1-20 | Meeting; short light at 11 |
| 2 Pond | 21-50 | Two yellows at 21; hedgehog at 31; mix |
| 3 Mushroom wood | 51-70 | Sleepyhead at 51; mix |
| 4 Beach | 71-100 | Mirror in wet sand at 71; three colours at 81; mix |
| 5 Snow | 101-120 | Old firefly at 101; mix |
| 6 Roofs | 121-150 | 1, 2, 3 at 121; mix; colour flower at 141 |
| 7 Crystal cave | 151-170 | Nothing new, two ideas at once |
| 8 Clouds | 171-200 | Everything, with a feast at 200 |

**Inside a set of ten**, two rhythms in turn, so that children do not feel the pattern:
- show, use, twist, breather, stretch, sly, breather, mix, peak, feast
- show, use, sly, stretch, breather, twist, mix, breather, peak, feast

*Show* has only the new idea and cannot really go wrong. *Sly* is a level where the first idea fails. *Peak* is the hardest. *Feast* looks full and is easy.

**The curve.** A simulated child draws the shortest plan, sees which lantern stays dark, and changes one thing. Average number of tries:

| Levels | Easy ones | Thinking ones | Hardest of ten |
| --- | --- | --- | --- |
| 1-50 | 1.0 | 2.6 | 4.3 |
| 51-100 | 1.1 | 3.8 | 5.2 |
| 101-150 | 1.2 | 3.3 | 5.5 |
| 151-200 | 1.1 | 3.5 | 6.2 |

- Without a limit on tries, the first draft had peaks of 15 tries on average. Too hard, though the solver called them fine. So the number of tries is a rule of its own.
- One child in ten needs 12 tries or more on seven drafts (89, 119, 149, 159, 169, 179, 193). The three-step hint of the design must catch that.
- 18 times two real thinking levels follow each other. There are never more than two in a row before a breather.
- In 109 levels "nearest first with a longer line" fails: 99 of the 100 thinking levels. Easy levels may be solved that way.

**Rewards**, by the owner's rule: nothing for an ordinary level. A finished set lights its part of the night map (20 times), and about eight clever moments give a light jar the first time. About 28 in 200 levels.

## 7. Are they 200 different levels?

Every draft gets a card with ten things a child could notice: lights, lanterns, ideas, who visits how many, bushes, where the lights start, how far from the first idea, how many plans work, why wrong plans fail, and symmetry. Refused: eight or more the same within eight levels, all ten the same anywhere, or nearly the same picture.

| | Drafts with ideas | Control: plain only |
| --- | --- | --- |
| Places filled | 200 | 186 |
| Average of most points shared with any other | 6.1 | 7.3 |
| Eight or more shared | 19 | 103 |

Five drafts break the rule: 3, 9, 28, 119 and 143. The first two are tiny learning levels, where likeness does no harm.

## 8. What to carry over when building

- The drafts are **not chosen by eye**. Someone must look at each one. 3, 9, 28, 119 and 143 must be made again.
- Keep the rule "every light is needed" in the level tests, next to the solver and the shaky finger.
- A fourth light needs a fourth colour and shape: green, a square.
- Obstacles can be long hedges, not only round bushes.

**Added when the drafts were converted** (`level-study/drafts.mjs`):
- The plans of the study are the shortest ways. The strict check has a window of 1 step, and then 83 of the 200 plans needed a small bend of at most 0.6 to wait. The converted drafts have those bends, so all 200 plans pass the strict check as they stand. Measuring a bare shortest way needs a window of 1.6.
- The limit on light is left out in levels 1 to 10, and in every level where it changes nothing. 82 levels keep it.
- A second model of a shaky finger (`reference/rules/wobble.mjs`, stops missed by up to 0.35, 60 drawings) gives less than 90% on 12 drafts: 32, 34, 40, 48, 62, 65, 83, 89, 130, 146, 189 and 196. Look at those first.

**Added on 2026-12-26:** two more ideas, measured in [crossing-and-bumping.md](crossing-and-bumping.md): lines that may not cross and lights that may not bump. Of the 200 levels as built, 65 have crossing lines in their plan and 79 have lights that would bump.

## 9. Not proven

- No child has played this. The simulated child changes one thing at random; a real one may be cleverer, or give up sooner. The curve shows which level is harder than another, not how many tries a child really takes.
- That a child understands the mirror, the old firefly or the numbers without words. Look at those three first when children play the first levels.
- That ten easy or hard levels in this order feel right. The breathers rest on other games, not on a test here.
- That nine ideas are not too many. If the test says so, drop the old firefly or the three-colour lantern first: they change the thinking least. Fewer ideas were not measured over 200 levels.
- The shaky finger is a model, not a finger on glass.
