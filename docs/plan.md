# Build plan

**This is the record of the build.** All packages up to Z1 are done, and so is X1, with the move to `main`. For a change to the game, see [how-to.md](how-to.md).

Each package below is one thread and can be built from this repository alone. While the game was built nobody opened a pull request: every thread pushed to `develop`. Since the move to `main`, a change goes by pull request, as [`CLAUDE.md`](../CLAUDE.md) says.

**The aim.** Levels 1 to 10 come online early, so that an owner can try them with a child while everybody builds on. All 200 levels follow without waiting for that test. What the test shows is worked in afterwards.

## 1. Order

```mermaid
flowchart LR
  A0[A0 Foundation] --> G1[G1 Garden] & F1[F1 Figures, lines] & U1[U1 Play screen] & P1[P1 Platform, save]
  C1[C1 Rules] --> T1[T1 Level tools]
  A0 --> T1
  G1 & F1 & C1 --> B1[B1 Board]
  T1 & U1 & B1 --> ON[ON First levels, coach]
  U1 --> H1[H1 Start, night map]
  P1 --> S1[S1 Settings]
  A2[A2 Sound] --> D1
  B1 & ON & H1 & P1 --> D1[D1 Playable 1-10]
  D1 --> Test{{Child test}}
  T1 --> L[L1-L5 Levels 11-200]
  G1 --> G[G2-G4 Places]
  B1 --> I[I1-I3 Ideas]
  D1 --> R1[R1 Rewards]
  D1 & L & G & I --> V[V1-V3 Go live]
  V & R1 & S1 --> TR[TR Languages] --> Z1[Z1 Release check]
```

A package can start when what it needs is done. "Done" means that `docs/progress/XX.md` on `develop` says `Status: done` and the checks on `develop` are green. The waves are only a way to read it; nobody waits for a whole wave.

| Wave | Packages that can run at the same time | Need |
| --- | --- | --- |
| **1** | **A0, C1, A2** | Nothing. C1 and A2 push after A0's first push (see A0) |
| 2 | G1, F1, U1, P1 | A0 |
| | T1 | A0, C1 |
| 3 | B1 | C1, G1, F1 |
| | ON | C1, T1, U1; its board part after B1's first push |
| | H1 | A0, U1 |
| | S1 | P1 |
| | G2, G3 | G1 |
| | L1, L2 | T1 |
| 4 | D1 | A2, B1, H1, ON, P1. Not S1 |
| | I1, then I2, I3 | B1. The three may run side by side |
| | G4, L3, L4, L5 | G1; T1 and L2 |
| 5 | Child test (people) | D1 |
| | R1, V1 | D1; V1 also G2 (pond), I1, L1, L2 |
| | BR | D1 |
| 6 | V2, then V3 | V2: V1, G2, G3, I2, L3. V3: V2, G4, I3, L4, L5 |
| 7 | TR | S1, R1, V3, ON |
| 8 | Z1, then X1 and the move to `main` | Everything. X1 needs the owner |

The shortest way to a playable game: A0, then G1 and F1, then B1, then ON and D1. When threads are scarce, these go first.

### Shared files
Most files have one owner for good: the package that lists them. These few change hands, one owner at a time and in this order. Anyone else writes the wish in the report, and the next owner reads all reports first.

| File | Owners, in order |
| --- | --- |
| `package.json`, lock file, `vite.config.js`, workflow, lint settings | A0, D1, BR, TR, Z1 |
| `src/main.js`, `index.html` | A0, D1, R1, BR, Z1 |
| `src/contracts.js` | A0, D1, R1, Z1. Everybody may add an **optional** field or fill in the type of their own module, in a small commit of its own that names the packages it affects |
| `src/app/` | A0 (skeleton), D1, R1, V1, V2, V3, Z1. `state.js` and `merge-saves.js`: P1 first, then D1 and R1 |
| `src/levels/index.js`, `tests/e2e/` | D1, V1, V2, V3, Z1 |
| `src/render/figures/lantern.js` | F1, I2, I3 |
| `src/render/scene/ideas/index.js`, `src/ui/play/ideas/index.js` | Everybody in I1 to I3 adds one line |
| `src/render/places/index.js` | G1, G2, G3 and G4 each add their lines |
| `README.md`, `docs/architecture.md`, `docs/design.md`, `docs/level-plan.md` | Everybody corrects the lines that their change makes untrue |

**Text to start a package with:**

> Build package **XX** of Pip's Fireflies in the repository `taurgis/pips-fireflies`. Check out the branch `develop`; `main` does not hold the plan. Read `CLAUDE.md` first, then package XX in `docs/plan.md`, the sections it names, the lines for XX in `docs/lessons.md`, and the reports in `docs/progress/` of the packages it needs. Work only in the files that package owns. Do not open a pull request: push to `develop` with the steps in `CLAUDE.md`. Finish with your report in `docs/progress/XX.md`, which goes through the "Done when" list.

## 2. Foundation (wave 1)

Every package also owns the tests of its files, in `tests/<same folder>/`, and the messages and CSS of its screens. New texts are written in Dutch and English; TR adds the other fourteen languages. Files copied from Wind-Ups keep all sixteen. Since TR, a new text comes in all sixteen at once: a test refuses one that does not.

### A0 Foundation
**Goal.** An empty but complete app that builds, tests, deploys and starts, with a working stub for every module.
**Files.** Everything at the top of the repository, `.github/`, `.githooks/`, `tools/{lint-rules,license}/`, `tools/{compat-lint,check-licenses}.mjs`, `public/`, `src/main.js`, `src/contracts.js`, `src/app/` (except `state.js`), `src/i18n/`, `src/shared/`, `src/ui/base/`, `src/render/{engine,pip}/`, `tests/{tooling,helpers}/`, and a stub in every other folder.
**Read.** [architecture.md](architecture.md), all of it.
**Build.**
1. **First push, as soon as possible:** `package.json` with the scripts of Wind-Ups (`dev`, `build`, `preview`, `lint`, `deadcode`, `test`, `lint:compat`, `lint:licenses`, `levels`, `e2e`, `verify`), lint, hook, the workflow, the licence, and tests that run. C1 and A2 wait for it before they push.
2. One workflow on every push to `develop`: run the checks, and deploy to Pages only when they pass. Pushes that change only documents start nothing. Publishes run one at a time, and an older version is never published after a newer one. **While Pages is not switched on yet, the skipped deploy does not make the checks red.**
3. The copies of the table in architecture.md section 6 that belong to these files, trimmed. `checkJs` for `contracts.js` and everything that uses it, in `verify`.
4. `src/shared/campaign.js` with the parts and the rule for open levels (design.md section 8).
5. A stub for every module in the table of architecture.md section 2 that meets its interface. One level can be drawn and solved through the stubs, with boxes and plain lines.
6. The tests for the import rules, the 400-line limit, buttons under 44 px, and "only the store touches `localStorage`".
7. Loading screen in the night's colours, message for browsers that cannot run it, focus ring only after a key, `overscroll-behavior: none`.
8. README, licence and `THIRD_PARTY_NOTICES.txt` true at the first deploy, with the origin of the tunes (it is in the README already).

**Done when.** `npm run verify` passes on a clean clone and on GitHub. The stub level can be solved in a browser at 375x667. The app starts without errors with the network off after one visit. Every module of the table exists. The report names the commit of Wind-Ups that was copied.

### C1 Rules, drawing and help
**Goal.** The complete game without a picture, with all nine ideas.
**Files.** `src/core/`.
**Read.** design.md sections 3 to 5, architecture.md section 2, `docs/reference/{rules,ideas}/`.
**Build.**
1. `path.js` from `reference/rules/path.mjs`: bushes and hedges, and fast enough for every frame (architecture.md, "A line under the finger").
2. `flight.js` from `reference/ideas/rules.mjs`, which already holds the basic rules and all six ideas, split into readable parts. It returns the `Flight` of the contract, uses `level.warm` where it is given, and has the event `out`.
3. `miss.js`: the earliest moment that went wrong, for every `why`, with the facts of [onboarding.md](onboarding.md) sections 4 and 9.
4. `session.js`: grabbing (a light, the end of a line, a line halfway), a stroke with limited light, undo without limit, wipe that can be undone, lines that are `given`, Pip's own lines (`demo`), and the pale line of help step 2, for which the light's own line makes way.
5. `solver.js`: from `reference/level-study/solve.mjs`, which knows all ideas, rewritten to be read. `help.js` on top of it: three steps, and the plan that is closest to what the child has drawn.
6. `feats.js`: about eight clever moments (design.md section 7). A thinking level is one with `dots` 2 or 3.

**Done when.** The answers equal those of `reference/ideas/rules.mjs` on 2,000 random flights, with every idea in it. All plans in `reference/level-drafts.json` pass strictly. Undo returns to the exact earlier lines in 1,000 random games. After any help of step 2, a plan that works still exists with that line. For the fullest draft, `smooth` and `fly` together stay under 4 ms on the build machine, and help under 100 ms.

### A2 Sound
**Goal.** Everything you hear.
**Files.** `src/audio/`, `tools/sound-levels.mjs`, `tools/sounds.html`.
**Read.** design.md section 9, `docs/reference/music/README.md`, the lines on sound in lessons.md.
**Build.** The engine, Pip's voice, the reader and the watch over the context from Wind-Ups. The eight tunes and themes. The effects of `SoundName`: `glow` is a note that hangs, `lit` closes its chord, `out` lets it die away softly ([onboarding.md](onboarding.md) section 5, "Sound"), `up` a yawn that turns into a hum, `wake` a sleepy snuffle and not a fright, `late` never sounds like a punishment. The lit lanterns of a level play one tune that ends on the octave. Beach borrows the tune of the pond.
**Done when.** Every sound has a test for length and peak. `sound-levels.mjs` puts music between -21 and -25 LUFS and every effect within its target. The song test passes for eight themes, and notes stay under 6 MB per theme. No audio exists before the first tap, and none while muted. `tools/sounds.html` plays everything for an adult.

## 3. Parts (wave 2)

### T1 Level tools
**Needs.** A0, C1. **Files.** `tools/levels.mjs`, `tools/levels/`, `tests/tools/`, `tests/levels/`.
**Read.** level-plan.md sections 2, 3 and 5, `docs/reference/level-study/README.md`.
**Build.** `npm run levels check` with the seven rules and the exceptions for teaching (section 3), for every `part-NN.js` in the folder, also when it is not live yet. `show 37` writes a picture (SVG, outside the repository) with lights, lanterns, obstacles and the plan, and prints what the solver knows. `draft 37` prints the draft as level data. `find 37 --count 20` searches boards for that place. Same seed, same answer.
**Done when.** `check` accepts at least 180 of the 200 drafts and says for the others which rule they break; the report lists them. It refuses one made-up bad level for each rule. A check of 200 levels takes under 60 seconds, in parallel processes. `find` fills *show*, *sly* and *peak* places of parts 3, 8, 13 and 20 within a minute each.

### G1 Place kit and garden
**Needs.** A0. **Files.** `src/render/places/{kit,shapes,anchors,index,garden}.js`, `tools/places.html`.
**Read.** design.md sections 6 and 9, architecture.md section 4, `reference/places.jpg`.
**Build.** The kit: ground, edge of the board, contact shadows, fixed spots for Pip and the moon, and obstacles from `Rock`, both round ones and hedges, in one mesh. The garden. Standing things stay outside the board and never in front of it.
**Done when.** Place and obstacles stay within their calls and triangles in all three qualities. Everything is freed after ten changes of place, with a test. A grey picture of the board still shows where a line may go. Screenshots at both sizes.

### F1 Fireflies, lanterns, lines and signs
**Needs.** A0. **Files.** `src/render/figures/` (firefly, lantern, hedgehog, flower), `src/render/lines/`, `tools/gallery.html`.
**Read.** design.md sections 3 and 9, architecture.md sections 2, 4 and 5.
**Build.** Instanced figures at three levels of detail, four colours with four shapes. The lantern: two halves that show what is wanted, are filled when that light was there, and get a tick when it burns; built so that a third pane and dots can be added. Lines with a dark edge and the white shape of their light at every step, for four lights in two meshes (the look: design.md section 9). The white circle, the glow and the pools of light, painted on snow and sand.
**Done when.** A test counts calls and triangles of the fullest level and stays in budget. Filling the buffers for four full lines takes under 2 ms, with no new geometry. In the gallery at the size of a 375 px wide phone, all four shapes, front and back of a firefly, and "wants, has had, burns" can be told apart, also in greyscale. Screenshots on a dark and a light ground.

### U1 Play screen
**Needs.** A0. Uses the stub board. **Files.** `src/ui/play/` except `coach.js` and `ideas/`.
**Read.** design.md sections 5, 7 and 8, architecture.md section 4 ("Fingers", "Board on the screen"), [onboarding.md](onboarding.md) sections 2 and 9.3.
**Build.** In the first levels a button appears when it is first of use; a level that was solved before shows them all. Go, Step back, Wipe, Home, the level, the light bar (only where light is limited), Pip as the button for help with its sign, the bubble with read-aloud, the solved card, the tired card, the card at the end of a part with two equal buttons. The bubble makes room while a finger draws. A seam for the coach: it decides what is said, U1 only shows it.
**Done when.** Tests for every state and button. Screenshots at 375x667, 320x568, 667x375 and 1024x768 in Dutch, with German-length text and in Arabic direction, without cut-off text and with the board at its smallest size or larger. Left-handed too.

### P1 Platform and save
**Needs.** A0. **Files.** `src/platform/`, `src/app/{state,merge-saves,preferences,play-time}.js`, `tests/e2e/update.e2e.mjs`.
**Read.** architecture.md section 2 ("The save") and section 5.
**Build.** Everything from Wind-Ups, with the fields of this save. Updates only when hidden with nothing open, or on a tap.
**Done when.** Damaged, half-written and missing saves load without losing the backup. Two tabs keep both their progress. A save of the two other Pip games is never read, changed or removed, with a test. No request leaves the app before consent. A browser test plays through a real update. The id in the manifest is `/pips-fireflies/`.

## 4. The first ten levels (waves 3 and 4)

### B1 Board and drawing
**Needs.** C1, G1, F1. **Files.** `src/render/scene/` except `teach.js`, `miss.js` and `ideas/{twins,sleepyhead,mirror,three,round,turn}.js`; `src/input/`.
**Read.** design.md sections 2, 3, 5 and 9, architecture.md section 2 and "A line under the finger".
**Build.**
1. **First push: a board that loads, draws and flies**, with the empty seams `teach.js`, `miss.js` and `ideas/`, so that ON and the ideas can start. The board can show a flight at any step, forwards and back, because a miss returns to its moment ([onboarding.md](onboarding.md) section 9.4).
2. Conductor and parts: fit of the camera with the space of the buttons kept free, lines, flight, arriving, glide home, help, party, good night.
3. While a finger draws, the others stand on their own lines at the same number of steps, and lanterns glow exactly as they will in the flight.
4. `ideas/hedgehog.js` and `ideas/flower.js` as the first two, which set the form for the others. Write that form down in architecture.md.
5. Drawing with one finger: pointer capture, points of one frame together, a second finger ignored, a cancelled touch gives the old line back. Keyboard: choose a light, move its line in steps, Go; with a visible marker.
6. `prepare` in steps of at most 50 ms, `lively` and `stir`.

**Done when.** A test flies the plan of every example level through the board without a screen and compares lanterns and colours with the `Flight`. A broken animation still ends the level in the right state. A line can be started while others glide home. In calm motion nothing bobs. In a browser slowed down six times, drawing a line on the fullest level never blocks longer than 50 ms. Within budget in all three qualities, measured and written in the report.

### ON First levels and the coach
**Goal.** A child understands without reading that the lights must arrive **together**. The owner asked for this in particular.
**Needs.** C1, T1, U1, and B1's first push for the board part. One package, never split over two threads at the same time.
**Files.** `src/levels/part-01.js`, `src/ui/play/coach.js` and its messages, `src/ui/play/ideas/index.js`, `src/render/scene/{teach,miss}.js`.
**Read.** [onboarding.md](onboarding.md) and [research/onboarding.md](research/onboarding.md), all of it. They lead where they differ from design.md or level-plan.md. Section 9 of the first is worked into the contracts and this plan.
**Build.** Levels 1 to 10, from the data in section 2 there. The demonstrations of `teach`. What a miss shows, before Pip says anything. Pip's lines at a start, after a miss and as help. The coach of section 5. Pip's own try (section 3) in a form that every later idea can use. The words, the miss and the help for `glow`, `hedgehog` and `flower` (section 6).
**Done when.** `npm run levels check` passes for part 1. Every line of section 7 there has a test. A test for each kind of miss proves that the picture comes before the words and points at the right lantern. A child that succeeds hears less, a child that is stuck gets the next step, and a pale line never counts as a line. Every line is at most six words in Dutch and English, twelve after a miss. With sound off and nothing read, levels 1 to 3 can still be understood from the picture; the report shows the pictures and says why.

### H1 Start screen and night map
**Needs.** A0, U1 (for the same buttons and cards). **Files.** `src/ui/home/`, `src/render/stage/`.
**Read.** design.md sections 7 and 8, the start-screen lines in lessons.md.
**Build.** Start, night map and jars. The map shows only parts that are live. The jars use one canvas. The name as text until BR draws it.
**Done when.** A child who cannot read gets from the start to the next level with one tap. The device's back button works. Every combination of nothing, half and everything solved has a test. Nothing on the map or among the jars shows what is missing. Screenshots at four sizes.

### S1 Settings, grown-ups corner and questions
**Needs.** P1. **Files.** `src/ui/settings/`, `src/ui/prompts/`. After D1 it connects itself in `app/menus.js`, if D1 was earlier.
**Build.** From Wind-Ups, texts included: language, sound, quality, calm motion, left-handed, read-aloud; behind the sum: play time, the game, saves, accessibility, about. About links to the licences; the link to a privacy page is hidden until X1.
**Done when.** Every setting works at once and survives a reload. The switch for crash reports cannot be reached without the sum and is hidden without an address. A restore that could not be stored says so and changes nothing. At 375x667 at most one area scrolls.

### D1 First playable version
**Goal.** Levels 1 to 10 from start to finish, online, on a real device.
**Needs.** A2, B1, H1, ON, P1. **Files.** `src/main.js`, `src/app/`, `src/levels/index.js`, `index.html`, `package.json`, `tests/e2e/`, `docs/playtest.md`.
**Build.** Replace the last stubs. Read all reports in `docs/progress/` and handle the wishes in them. Prepare the first level behind the start screen. A browser test that solves all ten levels by drawing, makes each kind of miss, steps back, wipes, leaves through Home, reloads and goes on. `docs/playtest.md`: one page for an adult in Dutch and English, from section 8 of [onboarding.md](onboarding.md).
**Done when.** The browser test passes upright and on its side. The page is live and works in flight mode after one visit. After a miss all lines are still there. Going Home and back brings the lines back. A step that throws in the board or the sound never ends a level. Calls and triangles are measured for the fullest level. **The report says in its first line that the child test can start.**

### Child test (people, not a thread)
An adult plays on a real phone or tablet and then lets a child play, following `docs/playtest.md`. Building goes on meanwhile. What it shows becomes a package of its own, **CT**, which may touch `part-01.js`, the coach, `teach.js` and `miss.js` once ON is done.

## 5. The rest of the night

### G2, G3, G4 The other seven places
**Need.** G1. **Files.** G2: `pond.js`, `forest.js`. G3: `beach.js`, `snow.js`. G4: `roofs.js`, `cave.js`, `clouds.js`, all in `src/render/places/`. May run side by side.
**Build.** As in design.md section 6, with the kit. Light and dark places must feel different at first sight. On snow and sand the light is painted.
**Done when.** As for G1, per place, plus one picture of all places side by side, in colour and in grey.

### L1 to L5 The levels
**Need.** T1; L3 to L5 also L2, for the comparison. **Files.** `src/levels/part-NN.js`:

| Package | Parts | Levels |
| --- | --- | --- |
| L1 | 2 | 11-20 |
| L2 | 3-5 | 21-50 |
| L3 | 6-10 | 51-100 |
| L4 | 11-15 | 101-150 |
| L5 | 16-20 | 151-200 |

**Read.** [level-plan.md](level-plan.md), all of it, and [onboarding.md](onboarding.md) section 6 for the first level of a part with something new. L1 to L5 write the `lesson` of that level with `demo`; its words come from ON or from I1 to I3.
**Build.** Start from the drafts. **They were chosen by a program and not by eye.** Look at every board in the picture of `levels show`. Keep, adjust, or replace. Drafts 3, 9, 28, 119 and 143 are made again. Write one sentence above each level that says what is special. L1 to L5 do not touch `index.js`.
**Done when.** `npm run levels check` passes for all parts together, after a rebase. The report has a table with number, ideas, tries, dots and the sentence, and shows the boards. It says how many drafts were kept, changed and replaced.

### I1, I2, I3 The looks of the ideas
The rules are in C1. This is what a child sees, hears and is told. **Need.** B1; ON for the form of the help texts.

| Package | Ideas | First level |
| --- | --- | --- |
| I1 | `twins`, `sleepyhead` | 21, 51 |
| I2 | `mirror`, `three` | 71, 81 |
| I3 | `round`, `turn` | 101, 121 |

**Files.** `src/render/scene/ideas/<idea>.js`, `src/render/figures/<idea>.js` where a figure is new, `src/ui/play/ideas/<idea>.js`, and `lantern.js` in the order of "Shared files".
**Read.** [onboarding.md](onboarding.md) sections 3 to 6: every idea is introduced in the same form. Section 6 has the mistake, the miss and the line for each.
**Build.** The look from design.md section 4, Pip's own try, what a miss shows for it, his words, its help. With one new figure or sign at most per idea.
**Done when.** The example of `reference/ideas/` can be played in the browser, upright and on its side. The idea reads in greyscale and without words, shown in a picture. The mirrored line draws itself in the same frame. The fullest draft with that idea is within budget. Taking the idea out is: its files, one line in each `index.js`, and its levels.

### R1 Rewards
**Needs.** D1. **Files.** `src/app/` for this part, `src/ui/home/jars.js`, `src/ui/play/part-end.js`, `src/render/stage/jars.js`.
**Read.** design.md section 7, `core/feats.js`.
**Build.** The part of the map that lights up, the light jars, the calm end of a part. At most one after a level.
**Done when.** An ordinary level gives nothing but its lit lanterns, with a test. Each clever moment can be earned in a test and is given once. No count, outline or empty place anywhere. Two tabs keep both their jars.

### V1, V2, V3 Going live
**Needs.** See the table in section 1. V1: parts 2 to 5. V2: 6 to 10. V3: 11 to 20. One after the other. **Files.** `src/levels/index.js`, `src/app/`, `tests/e2e/`.
**Build.** Put the parts in `index.js`, load places when they are needed, and keep the first download small. Look at every *show* level in the game.
**Done when.** All levels of these parts are solved in a browser by drawing, by a run started by hand. A save from the version before goes on at the right level. The first download stays under 1.5 MB. No step longer than 50 ms at a change of place. Screenshots of one level per part at both sizes.

### BR Name, icon and first picture
**Needs.** D1. **Files.** `tools/brand/`, `public/icons/`, `public/splash/`, the name on the start screen and the loading screen.
**Build.** The name as a drawing with a lantern in it, in the style of the other two games. Icon: Pip's face from the front with a firefly, on one flat colour. **Show the owner two or three icons and wait for the choice.**
**Done when.** The icon is clear at 48 px and in a round cut. Launch pictures for iOS. All pictures come out of one command.

### TR Sixteen languages
**Needs.** S1, R1, V3 and ON, so that texts no longer move. **Files.** All `messages*.js`.
**Read.** `docs/research/languages.md` in Pip's Pocket Forts, sections 5 to 7.
**Build.** The other fourteen languages for every text, from the situation and not word for word, with a short word list (light, lantern, together, line, Pip). French and German keep a child's tone.
**Done when.** From now on a test refuses a missing or extra key in any language. Screenshots of play, solved and settings in German, Arabic, Hindi and Japanese at 375x667 without cut-off text. The report says which languages no native speaker has read.

### Z1 Release check
**Needs.** Everything above, and CT if the child test has been done.
**Build.** Read all reports and handle what is open. All 200 levels in a browser, offline, keyboard only, calm motion, 16 languages, colour-blind view, save and restore, an update over an open level. Measure drawing and flying on the fullest level. Play the first two parts as a child would and take out what jars. Remove leftover stubs and `docs/reference/prototype/` if nothing needs it. README with pictures.
**Done when.** The report lists what was checked, on what, and what is still unproven.

### X1 Privacy page and `main` (later, with the owner)
Done: see [progress/X1.md](progress/X1.md). What was asked:

The page is built like that of Wind-Ups, from what the build really does. It needs to say who is responsible for the site, and only the owner can give and approve that. Nothing about it is written anywhere before then. After that, and when the owner says so, everything goes to `main`; `.github/workflows/deploy.yml` changes in the same step, and the `github-pages` environment must allow `main`.

## 6. What only the owner can do

| When | What |
| --- | --- |
| Now | Switch on GitHub Pages: Settings, Pages, Source: **GitHub Actions**. Then Settings, Environments, `github-pages`, Deployment branches: add `develop`, because GitHub normally allows only the default branch. If `github-pages` is not in the list yet, it appears after the first deploy |
| After D1 | Play levels 1 to 10 on a real phone or tablet, then the child test |
| During BR | Choose the icon |
| Any time | A tune for the beach by moonlight. Until then it borrows the tune of the pond |
| Before Z1 | Optional: an address for crash reports, as repository variable `VITE_SENTRY_DSN`. Without it the switch stays hidden and the game works normally |
| After Z1 | X1, and when `main` takes over |

## 7. If something slips

- The child test needs only A0, C1, A2, G1, F1, T1, U1, P1, B1, H1, ON and D1.
- S1, BR, R1 and the languages can come later without holding up a level.
- If an idea is late, the parts before it still go live. If it is taken out: level-plan.md section 1.
- If the child test changes how together is taught, only CT follows. If it changes a rule, C1's files, T1's check and all levels are affected, so say so at once in this file.
