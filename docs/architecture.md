# Architecture

A Vite app without a backend: Three.js (WebGL2), plain ES modules, installable and offline through `vite-plugin-pwa`. Hosted on GitHub Pages at `/pips-fireflies/`, built from the `main` branch. It is built like [Pip's Wind-Ups](https://github.com/taurgis/pips-wind-ups), and takes much code from there (section 6).

## 1. How the parts fit

```mermaid
flowchart LR
  Finger["input/"] --> Game["app/game.js"]
  Levels["levels/ (data)"] --> Session["core/session"]
  Game --> Session
  Session -- Flight --> Game
  Game --> Board["render/scene (shows the Flight)"]
  Game --> Play["ui/play (buttons, coach, card)"]
  Game --> Audio["audio/"]
  Game --> State["app/state (the save)"]
```

`core/` works out everything that will happen with the lines, as data: a **Flight**. The preview under the finger, the flight, the explanation after a miss, the help and the level tools read that same Flight. The picture never decides a rule, and the rules never wait for an animation.

## 2. Contracts

[`src/contracts.js`](../src/contracts.js) holds the types and what each call means; those of the sound are in `src/contracts-sound.js`. It was there before any code. `npm run typecheck` checks it and every file in `src/` that names it. Changing it is a small commit of its own by the package that owns it at that moment ([plan.md](plan.md), "Shared files"), and the message names the packages it affects.

| Module | Interface |
| --- | --- |
| `core/path.js` | `STEP`, `dist`, `lengths`, `length`, `at`, `free`, `extend`, `smooth` (as in `reference/rules/path.mjs`), and `position`, `smoothOn` (smooths only what grew), `lineThrough`, `MAX_POINTS` |
| `core/flight.js` | `REACH`, `WARM`, `NEST`, `STRICT`, `fly(level, paths, window?)` → `Flight` |
| `core/flight/bumps.js` | `TOUCH`, `STILL`, `bumpsOf(level, tracks, end, how?)`: where ticklish lights touch (`level.ticklish`) |
| `core/apart.js` | Lines that may not cross (`level.apart`): `groundFor(level, paths, fly)` is what a new line slides along, `crossing(level, paths)` the first two that cross, `touching` and `blockedBy` whose fence stops the finger |
| `core/miss.js` | `explain(level, flight)` → `Miss \| null` |
| `core/session.js` | `createSession(level)` → `Session`. The game calls `look(ms)` every frame, which goes on with the study of the level |
| `core/solver.js` | `study(level, options?)`: every plan (who serves which lantern, in which order), which ones work, how long they need, whether every light is needed, and nearest-first. `null` when there are too many plans. `studying` is the same in pieces |
| `core/help.js` | `nextHelp(level, paths, step)` → `Help`. `look(level, ms)` studies a level a little at a time; until it is done, help gives the level's own plan |
| `core/feats.js` | `FEATS`, `createVisit(level)` → `{ launched(flight), helped(step), moments() }`, `earn({ part, moments, feats })` → `Earned \| null` |
| `levels/index.js` | `LEVELS`, in order and without a gap |
| `shared/campaign.js` | `LEVELS_PER_PART` (10), `PARTS` (place of each part), `partOf(id)`, `placeOf(id)`, `levelAt(part, n)`, `isOpen(id, solved)`, `nextLevel(solved, count)`, `otherLevel(solved, count)`, `completedPart(solved, id)`. The rules are pips-engine's (`shared/journey.js`, `oneBehind`) |
| `shared/{play-time,settings}.js` | The files of pips-engine at the paths they had: the sums of the play limits, the choices of the settings |
| `shared/jar-colours.js` | The firefly of each light jar, for the shelf and the card |
| `render/engine/Engine.js` | `createEngine(canvas, { quality })` → `Engine`. The engine itself is pips-engine's (`look/Engine.js`); this file gives it the colours, the sun and the ink lines of this game, and passes on `describeDevice` and `rest` |
| pips-engine `look/watch-shaders.js` | A chip that refuses a shader: `paintfailed` on the canvas, and `app/recovery.js` (pips-engine's, with Pip above the words) asks for a grown-up (`draw.failed`), with the fault and the chip in small letters. No shader builds an array with a constructor, which Mali chips refuse (`tests/render/shader-rules.test.js`) |
| `render/engine/warm.js` | `warmDraw`: one part drawn unseen into one pixel, behind the start screen |
| `render/figures/` | Fireflies, lanterns, hedgehog, flower, each `createX(max, { preset })` → a set with per-item values, instanced but for the hedgehog, no board logic. The hedgehog is the one of every Pip game (pips-engine `creatures/`), in this game's own nest. `createCast()` draws all of them with their signs, shades, circles and light from one plain description (a firefly 1.22 times the size of its model); `castSteps` makes what it needs ahead. `glass.js` has the materials for what gives light: the panes of a lantern are glass with a shine worked out from the way they face, and wear the shape of their light from the same picture as the signs, with no draw call of its own |
| `render/lines/` | `createLines(maxLights)`: every line in two meshes, the ribbons and the soft light around them; `guide` lays one pale line beneath them, for help. `ribbon.js` works out their picture in the shader, `style.js` holds the sizes ([why](research/lines.md)). `createSigns()`: the shapes at lanterns and lights; `createMarks()`: circles and shades on the ground; `createGlow()`: painted light, premultiplied, where one number says how much of the ground it covers (less on a dark place, all on snow and sand). Each of those three is one mesh, and they share one picture, worked out in code |
| `render/places/index.js` | `placeFor(name)` → `Place`, and `freeScenery(object)` for what a place made. A place is a recipe for `kit.js`, which says what it holds; `garden.js` shows one. `steps(preset)` does the work of `build` ahead, in small pieces. The steps, giving a place back, gluing shapes and noise come from pips-engine `world/` |
| `render/scene/BoardScene.js` | `createBoard(engine)` → `Board` |
| `render/stage/StageView.js` | `createStage(canvas)` → `StageView`. While a level is up its canvas gives the picture buffers back (`rest`). On the start screen the canvas is the whole screen: Pip has his part of it (`resize(room, name)`), `garden.js` puts the place around him, and `print.js` draws what stands still once and lays it under him from then on. His fireflies dart aside while he leaps, so that none flies through him (`layout.js`) |
| `render/stage/look.js` | The richer light of the start screen (pips-engine `look/rich-light.js`): moonlight in the shade, a rim of the sky, a dark foot in the colour of the grass and a thinner ink line. It is on only while the place stands round Pip, and it is put on this screen's own renderer: the jar page and the levels are drawn as before. Old devices and Battery saver have no rim |
| `render/stage/night.js` | `createNight()`: the 70 motes round Pip (pips-engine `look/motes.js`; none on an old device or on Battery saver, and they stand still in calm motion) and the soft shade that he sits in (`look/contact.js`) |
| `render/land/index.js` | `landSteps(name, half)`: the painted land behind a place, one drawing without a lamp. `recipes.js` says what lies there; the triangles and the things are pips-engine's `world/paint.js` and `world/things.js` |
| `input/DrawInput.js` | `createDrawInput(canvas, handlers)` → `DrawInput` |
| pips-engine `ui/base/zoom.js`, `platform/zoom.js` | `guardZoom()` keeps Safari from zooming under a pinch; `isZoomed(window)` is what the finger handlers and `base.css` go by. As in Wind-Ups |
| `ui/play/index.js`, `ui/home/index.js`, `ui/settings/index.js` | `createPlayUi`, `createHome`, `createSettings` |
| pips-engine `ui/play/`, `input/` | What the screen of a level and the keys have in all Pip games: what a card says about resting, the offer of sound, the wait before a button answers, the words that are the same, and the ring and the helpers of the keys (`ring.js`, `still.js`). The card after a level and the one after a part are this game's own (`ui/play/{card,part-end}.js`) |
| `ui/home/start.js` | What is this game's on the start screen. The one canvas, the parts of the screen, the screens and the way back and the words that are the same are pips-engine's (`ui/home/`) |
| `audio/index.js`, `pips-engine/audio/read-aloud.js` | `createAudio()` → `Audio`, `createReader(...)` → `Reader`. How the sound is made and when it may play is the shared engine's (`pips-engine/audio/`); `audio/` holds this game's tunes, themes and effects |
| pips-engine `platform/`, `app/` | What all Pip games do alike: the loop, the guard against throwing parts, a lost or refused picture, preferences, play time and its limits, the button sounds, installing, updates, the back button, crash reports and the test hook. `pips-engine/platform/shell.js` is the seam: the web's version, or with the export condition `app` the one for an app, which has no installing, no updates and no crash reports |
| `platform/` | `store.js`: what the save holds and its key; the storage, with the backup copy, export and restore, is pips-engine's (`platform/store.js`, `save-fields.js`). `pwa.js` and `crash-reports.js`, with `app/{crash,recovery,startup-error,button-sound}.js`, hand the engine what is this game's: the service worker, the DSN and the SDK, the name and the drawing above a notice, its own sounding buttons |
| `app/visit.js` | `createRewardVisit(level, replay)`: the visit of `core/feats.js` as the game keeps it. It stays with the lines of a level left half way; on a replay nothing is "the first time" |
| `app/kept-level.js` | `createKept(store)`: a level left half way goes on where it was, in memory or out of the save (`halfway`), also after the page was dropped or reloaded |
| `ui/base/slid-taps.js`, `ui/base/ghost-taps.js` (from pips-engine) | A tap that slides up to 30 px still counts; a second quick tap on the same place does not press what has just come there |
| `ui/home/map.js` | `createMap` → the map. The way with its stops, the levels of a part, the way back and what is reached are those of all Pip games, from `pips-engine/ui/walk/` (`map.js`, `map.css`, `progress.js`); this file and `map.css` beside it give them this game's parts, drawings, words and colours |
| `ui/home/places/` | The pictures of the map: each place without its sky, Pip, and `places.css`. Made by `npm run map -- <this checkout>` in pips-engine from `tools/map-scenes.js`; `walk.css` of pips-engine lays them on the walk. Make them again when a place or Pip changes. Loaded with the map, kept offline |
| `i18n/`, `ui/base/`, `ui/prompts/`, `ui/settings/` | Most of it is pips-engine's: the languages, the dialog, the sum, the notice, the turn screen, the guards for taps, the cards, the settings and the grown-ups corner, with their words. A file here passes it on or hands it what is this game's: the redo drawing, `own-messages.js`, the emblem of a notice and the look (of the style sheets, what the games share is pips-engine's, which these files import, as `ui/home/home.css` does). A change to a shared screen is made there and reaches this game with a newer commit in `package.json` |
| `app/state.js` | `createState(parts, hooks)` → `{ save, apply(), change(patch), solved(levelId, moments), keep(patch), store(), replace(save) }`. It, `app/menus.js` and `merge-saves.js` hand pips-engine (`app/state.js`, `levels.js`, `merge.js`, `around.js`, `menus.js`) what is this game's: the moments a level brings and the fields two tabs may both add to |
| `i18n/index.js` (from pips-engine) | `t(key, vars?)`, `setLocale(id)`, `detectLocale()`, `registerMessages(namespace, byLocale)`, `onLocale(fn)` |

### The board
`render/scene/BoardScene.js` holds which step of which Flight is on the screen, and moves that step: with the finger, with the flight, with a glide. Everything else is a part of its own:

| File | |
| --- | --- |
| `moment.js` | The figures at one step, forwards and back. No state |
| `picture.js`, `drawing.js` | One picture: the moment, the ideas, help, miss and lesson, and the lines |
| `flyer.js`, `playback.js` | The flight at 1.7 steps a second, its cues, its end; three times as fast after a tap (`hurry`) |
| `party.js` | The stars at the lanterns and the camera that leans in at a win (pips-engine `feel/burst.js`, `feel/camera.js`) |
| `prepare.js` | What is made before a level is on the screen |
| `fit.js` | The camera, and finger to ground and back |
| `scenery.js`, `host.js` | The place, and Pip beside it: his moods, and what he looks at (the line under the finger, else a hand on the board, else for a few seconds what a hint names). To point he stays sitting and lifts a paw, his eyes on that thing but never further round than 1.7 radians, or the child loses sight of his face. He holds his chin up, because the camera looks down on him |
| `timeline.js`, `effects.js` | What takes time: glide, waits, arriving, good night, jumps |
| `help.js` | The three steps of help |
| `miss.js`, `teach.js` | What a miss and a lesson show. They get a `BoardContext` (typed in `BoardScene.js`): `show` and `glide` to a step, `wait`, `tween`, `dress` to add to every picture, `trace` for a line of their own, `rest` for the white piece, `token` to know that they were skipped |

The picture is built once a frame, in `update`; `lines` and the other calls only say what it has to show. A part that throws is left out and reported, and the flight still ends where the Flight says.

**An idea on the board** is one file in `render/scene/ideas/` and one line in its `index.js`. It is an object with a `name` and `uses(level)`, and as far as it needs them: `dress(cast, moment)` to add or change figures at one step, `stopsAt(flight)` to end the flight early, `pops(event, moment)` to let a figure jump, and `props(level, preset)` for things of its own on the board. `moment` holds the level, the Flight, the step `s`, the time and whether motion is calm. `hedgehog.js` and `flower.js` are the two to copy; `sleepyhead.js` also has a figure of its own on the board, as `props`, and shows its own miss from the Flight. What an idea adds to a common figure goes with that figure: the die faces of `turn` are placed by `figures/lantern.js`, and the glasses of `round` take over where the firefly's body is, just before each picture (`figures/round.js`).

**An idea in Pip's words** is one file in `ui/play/ideas/` and one line in its `index.js`, where the form is typed (`CoachIdea`). It has a `name` (the `lesson.idea` of the level that introduces it), `uses(level)`, `messages` with its own texts in Dutch and English (the other languages of all ideas stand in `messages-{west,middle,asia}.js` in the same folder, by language and then by idea; those of fences and ticklish lights, the last two, in `messages-later.js`), and as far as it needs them five hooks that each give `{ key, colors }` or null: `say`, `ask` and `win` for that level, `miss(miss, level)` and `help(help, level, miss)` for every level with the piece. What a hook leaves out comes from the common words in `coach-messages.js`. `glow.js` and `hedgehog.js` are the two to copy. A test counts the words of every idea.

**The coach** (`ui/play/coach.js`) decides when Pip speaks and helps ([onboarding.md](onboarding.md) section 5). It reads the lines through `paths`, asks for help through `onHelp`, and for a hand at a light through `onNudge`.

**The keyboard** draws through the same calls as a finger: arrows move a ring, Enter or space puts the pen down and lifts it, a number chooses a light when `DrawHandlers.stops` gives their places, Escape takes the line back. An arrow also counts while a plain button of the play screen has the focus, as after Tab: it takes the focus back to the board. Enter and space stay with the button. The pen stays down when the window loses the focus; a finger's line goes back then.

**The end of a level** (`app/ending.js`): the party first, the card a moment later (pips-engine `feel/party.js`). **A touch without an answer** gets a ring and a tick (`app/answer.js`, pips-engine `feel/touch.js`), and `main.js` goes into a level behind a swarm of fireflies: `render/passage.js` draws it, `feel/passage.js` keeps the time.

**Drawing by taps** (`app/tap-draw.js`). `DrawInput` calls `onTap` for a finger that came down and up in one place, after giving back what it had taken. What a tap means is in `core/session/tap.js`, without a screen. A piece is drawn as a finger would draw it, through `game.down` (which is told the light and the point of the line, so that no other line is picked up), `move` and `up`.

**The buttons over the board** (`app/board-stops.js`, texts in `ui/play/board-names.js`) are for switches, screen readers and Tab: a real, named button from pips-engine (`ui/board-buttons`) over every light, lantern, flower and hedgehog, and, while a light is chosen, over a grid of points 1.5 units apart. A finger goes through them. They choose a light and draw pieces through `app/tap-draw.js`.

### The save
Key `pip-fireflies.v1`, with `pip-fireflies.v1.backup`.

| Field | |
| --- | --- |
| `solved: number[]` | Level numbers. The map, the next level and the parts follow from it and are not stored |
| `feats: string[]` | Clever moments, in the order they were earned |
| `newest: Earned \| null` | What was earned last |
| `halfway: Halfway \| null` | The level that was left half played: its lines and steps back as short numbers (`core/session/saved.js`), the help given and what counts for a light jar. The last one only; dropped when it is solved or its level has changed. At most about 4096 points. Left out of the text a grown-up copies |
| `help: { [idea]: number }` | How often an idea went well without help, 0 to 9. Below 2 it is fresh ([onboarding.md](onboarding.md) section 5) |
| `playLog: { [day]: [seconds, levels] }` | The days before today, the last 28 with play, for "How it is going" in the grown-ups corner. pips-engine files and merges them (`platform/play-log.js`); `app/progress.js` says what the page shows of this game |
| `muted: true`, `soundChosen`, `mix`, `locale`, `localeChosen`, `quality`, `calm`, `extraClear`, `readAloud`, `leftHanded`, `parental`, `playToday`, `crashReports: false`, `crashPromptDismissed` | As in Wind-Ups |

- **Who keeps what.** `platform/store.js` says which fields there are, in which order, and checks the half-played level. pips-engine reads and writes: `createStore` for the key, the backup, export and restore, `createFields` for the fields that every Pip game has. The order of the fields is part of the checksum: never sort them.
- **One writer.** Only `app/state.js` calls `saveStore`; a reset and an import are written by the store itself. A test says so. Nobody changes the save object in place.
- **Two tabs.** What this tab added is laid on top of what the other tab stored (`app/merge-saves.js`).
- **Only its own copy.** The text that is stored or copied names the game, and the name is part of its checksum. So a copy of another Pip game is not restored here, and one of this game not there.
- **Never raise `VERSION` on its own.** Code that is still open in another tab reads another version as no save, and writes over it. A new field needs no new version. A new format gets a new key.
- **A level number never changes its level** once it is online. New levels come after the last one.
- A new field gets a line in `sanitize()`, in `merge-saves.js` and in `resetProgress()`, with a test each.

### Only what moves is drawn
While something moves or has just changed, the board is drawn on every frame. Otherwise 30 times a second, and in calm motion not at all (pips-engine `look/pace.js`). A finger that draws counts as moving. Any movement the board cannot see for itself calls `board.stir(seconds)`. Pip says so himself with `busy`: a leap, the start of a pose, a fade in calm motion. His breathing and waiting look fine at 30. Shadows are redrawn with full-rate pictures and otherwise at most ten times a second. Only full-rate pictures feed the watch over the quality.

### A line under the finger
The hardest moment for an old iPad: on every frame the line grows, is smoothed, the whole Flight is worked out, and the meshes change. So:
- Points of one frame are handled together, and the picture is built once per frame, not once per pointer event.
- The buffers for lines and signs are made once, at their largest size, and only filled. No new geometry while drawing.
- `smooth` and `fly` stay under 4 ms together for the fullest level on the build machine. Allocate little.

## 3. Folders and import rules

Which package owns which file is in [plan.md](plan.md), one line per package. Tests live in `tests/<same folder>/` and belong to the same owner.

```text
src/contracts.js        the types
src/contracts-sound.js  the types of the sound
src/main.js             under 200 lines: makes the parts and connects them
src/app/                game, visit, pip-shows, place-ahead, state, menus, warm-up, and what passes this game's own to pips-engine
src/core/               rules, session, solver, help, feats
src/levels/             part-01.js to part-20.js, ten levels each, and index.js
src/shared/             facts that more than one part needs
src/render/{engine,pip,figures,lines,places,scene,stage,land}/
src/input/  src/audio/  src/platform/  src/i18n/
src/ui/{base,play,home,settings,prompts}/
tools/                  levels, brand, privacy, licences, lint rules, meters, screens
docs/reference/         tested rules, the tunes, the first sketch of the picture
```

Checked by a test from A0:
- `core/`, `levels/`, `shared/` and `i18n/` import only themselves. `core/`, `levels/` and `shared/` use no DOM, no Three.js and no `Math.random()`.
- `render/`, `audio/`, `platform/` and `input/` may use those four and `contracts.js`, not each other. `input/` gets the board as an argument. `platform/` also uses the shared engine's `platform/`, and `input/` its `platform/zoom.js`.
- A folder in `ui/` may use itself, `ui/base/`, `i18n/`, `shared/` and `contracts.js`, and of pips-engine what is in its `ui/`: the shared screens and the walk of the map. Screens do not read each other's classes or texts, and nobody watches the page with a `MutationObserver`.
- **Ideas stand alone.** What only one idea needs is in files with its name: `render/scene/ideas/<idea>.js`, `render/figures/<idea>.js`, and its texts and help in `ui/play/ideas/<idea>.js`. An `index.js` in the first and the last folder lists them, one line each. The rules of all of them are together in `core/flight.js`, `core/flight/` and `core/apart.js`, because they act on each other.
- Only `main.js` and `app/` import everything.
- Only the save that `platform/store.js` sets up touches `localStorage` (through pips-engine's `platform/store.js`), and nobody clears it.
- No file in `src/` is longer than 400 lines.

**Messages.** Each feature has one `messages.js` with one block per language, bundled. Where that would pass 400 lines, `messages.js` holds Dutch and English and `messages-{west,middle,asia}.js` the others (the coach's: `coach-messages-*.js`). A test refuses a text that is missing or extra in any of the sixteen, or that fills in other names than the English one. In `ui/base/`, `ui/prompts/` and `ui/settings/` the words are pips-engine's; what this game says its own way stands in `own-messages.js`. The words of the play screen that are the same in all games are pips-engine's too (`ui/play/messages.js`); `ui/play/messages.js` here holds what is this game's and merges the two.

**Styles.** Each feature has its own CSS file. The shared variables are in `ui/base/`; the style sheets of buttons, dialogs, the sum, focus and the turn screen are pips-engine's, imported there.

**Browser tests** find buttons through `data-key`, never through text or class names.

## 4. Budgets

The floor is Safari/iOS 15 on an iPad Air 2.

| Quality | Draw calls | Triangles per frame | Triangles per firefly / lantern | Pixel ratio | Shadows, ink lines |
| --- | --- | --- | --- | --- | --- |
| High | 80 | 200,000 | 3,000 / 3,000 | up to 2 | both |
| Balanced | 60 | 100,000 | 1,500 / 1,500 | up to 2 (1.5 on an old device), at most 1.2 million pixels | shadows; ink on figures and Pip only |
| Battery saver | 40 | 40,000 | 700 / 700 | up to 1, at most 0.8 million pixels | no shadows; ink on figures and Pip only |

The counts include the shadow and ink passes and the light edge (below), for the fullest level: 4 lights, 4 lanterns, 1 hedgehog, 1 flower, 6 bushes or hedges and 4 lines of full length. The first sketch of this game used 87 to 143 calls, because every figure and bush was a mesh of its own. How to get below it:

| Part | Calls at most (High, with shadow and ink) |
| --- | --- |
| Place: ground, standing scenery | 5 |
| Bushes or stones of the level | 3 |
| Fireflies: body, tail, wings, eyes, collar; the light edge draws three of them once more | 10 |
| Lanterns: stump and frame, two or three panes | 8 |
| Hedgehogs and flowers | 8 |
| Pip | 6 |
| Lines and their glow, signs, pools of light, marks | 10 |

**What lives round the board** (`render/scene/extras/`). `life.js` places what each place has from pips-engine's `world/life/`: in the garden two of butterflies, birds and a snail, and buds that open at a tap; at the pond a dragonfly, small fish, reeds and light on the water; in the forest an owl and falling leaves; on the roofs an owl. `weather.js` draws what only this game has: clouds that float by, snow and northern lights that wave. Which ones follows from the level number. Nothing lies over the board, so what flies or darts keeps its spots on one side of it (`tests/render/scene/surroundings.test.js`). It rests in calm motion and hides in "Extra clear". On top of the budgets above it takes at most 5 draw calls and 1,500 triangles.

**The board stands out** (R3 of pips-engine's `docs/plan.md`). The engine is `fresh`: colours turn into shade and stay their own, each line takes the hue of its figure, and figures keep their line on Battery saver; `installFreshLook()` does the same for the start screen, which may draw first. Each place says in `look` how its board stands out, and `lookOf` (`render/places/index.js`) hands it to `engine.setPlace` as a level loads. On every ground but the clouds (`floor: 'dark'`) a cream edge goes round the figures, one more draw of each; on the clouds (`'light'`) their line is darker and thicker. Only the scenery takes the mist (`withMist(sceneryMaterial)`): beyond the board and Pip it goes towards a darker night, or a paler one where the place is pale. The z's of a sleeper and the hedgehog have no edge (`userData.edge = false`): round small flat parts and spikes it fills the gaps. In "Extra clear" (`Board.setExtraClear`) the engine makes that mist stronger and greyer and the edge and line wider, and `scene/party.js` throws no stars.

Of the triangles of a frame, the place and the obstacles of a level take at most 60,000 on High, 30,000 on Balanced and 14,000 on Battery saver, shadow and ink passes included. To stay there, only the obstacles cast a shadow; what stands around the board has its shadow painted on the ground. `tests/render/places/` holds every place to this.

The start screen takes at most 16 draw calls and 48,000 triangles on Balanced (40,000 until the rounder Pip of engine 0.9.0, who has about twice the triangles; the triangles went to him and not out of the scenery), counting everything in it, also what is drawn once (`tests/render/stage/start.test.js`). Pip is made finer there only on High. Its still part is kept as a picture, so a frame draws Pip, the fireflies, what moves far off and that picture: under 60% of the frame time of level 21.

**Quality "Auto"** starts at Balanced on phones and tablets, High on a strong computer. A device that cannot keep the pace of its screen first gets 30 even pictures a second at full sharpness, then ×0.89, ×0.79 and ×0.63 of the pixels, and only then Battery saver (pips-engine `look/steady.js`, asked for with `pace: 'auto'`; the loop holds to `engine.beat`). A screen of 120 Hz is drawn at 60. A device that is not old and holds the pace of its screen draws Balanced 1.25 times as sharp before it tries High, where the screen has the pixels, and gives that up first when pictures get slow (pips-engine 0.20.0). It climbs only at a level load. An old device never climbs above Balanced.

**No step blocks for more than 50 ms.** The first level is prepared behind the start screen, one small step per frame, its bushes and stones too. Then every mesh is drawn once, alone, into a single pixel, also the figures and lines that are not there yet: much of a shader program is only made at its first draw, and on an old tablet the first level would hitch. As a level is loaded, the programs of all that hangs on the board are made, hidden things too, such as the lines (`Engine.compile`), so that none is made while it is played, also when Play was tapped before the warm-up was done (`tests/e2e/programs.e2e.mjs`). The echo of the sound is made after the first tap, a few milliseconds at a time while nothing moves. The engine and the board are made after the start screen is drawn, and Pip in small steps of his own (`render/pip/ahead.js`, which runs `pipSteps` of the fox). The start screen makes its own figures the same way and says when they are all in (`onSettled`). The scenery of the next place is made in such steps while the last level before it is still on the screen, and behind the start screen for every place the night map can open; so are the bushes and stones of the levels that can come next (`app/place-ahead.js`). A change of place then builds nothing at the tap.

**First download** at most 1.5 MB compressed, without the crash-report code. **Notes of the music** at most 6 MB of memory per theme. How the notes sound (bodies, three tones for each seat, the playing rules of `express.js`, the room and the mix) is in `research/sound.md`.

**Fingers.** A light is taken within 28 CSS pixels of the figure at any size, and within 1.15 units, whichever is larger. Go is at least 64 px high, Home 52, nothing under 44.

**Board on the screen.** On 375x667 the board is at least 330 px wide, on 320x568 at least 280. The bubble may not cover it while a finger draws. A device on its side has the buttons at the sides, so that the board gets the height.

## 5. Traps already found

- **Shared origin.** All Pip games run on `taurgis.github.io` and share `localStorage`. Never call `clear()`. Clearing the site's data erases all of them; the privacy text has to say so.
- **Manifest.** `id: '/pips-fireflies/'`, `start_url` and `scope` relative. A relative `id` is resolved against the origin, and a browser would take two games for one.
- **Updates.** Applied only while the app is hidden with no level and no dialog open, or when someone taps Update on the start screen. The message with that button floats at the bottom of the start screen (`pips-engine/ui/update`), so nothing there moves for it.
- **The first visit.** The first worker takes the page that brought it (`clientsClaim`). Without it, what that page had not loaded yet failed without a network until the game was opened again.
- **Safari storage.** A site that is not on the home screen can lose its data after seven days of Safari use without a visit. Keep the backup, and explain installing in the grown-ups corner. An installed app on iOS starts with empty storage.
- **Speech on iOS** must start inside the tap itself. Only voices with `localService` are used; others send the text to a server.
- **Sound on iOS.** The context can be interrupted or hang. The engine's `pips-engine/audio/sound.js` sees to that; `audio/index.js` only hands it this game's themes and effects.
- **Crash reports.** Sentry's own defaults send more than we want. Take `platform/crash-reports.js` from Wind-Ups with its tests, and keep it out of a build without `VITE_SENTRY_DSN`.
- **Ink line.** A shape with an ink line has to come out of `merge()` of pips-engine (`render/engine/geo.js` passes it on), which adds `inkNormal`, and may not be turned afterwards.
- **Depth.** Lines, signs and glow all lie on the ground. Give each its own height or `renderOrder`, or they flicker on old devices. Lines write no depth: what lies on top follows from the order of their triangles in the index.
- **Added light** disappears on snow and sand. Places with `glow` under 0.7 paint it instead (`render/lines/glow.js`).
- **Light behind a figure.** A bright halo or pool takes contrast from the edge of the figure in it. Measure with `npm run clarity` of pips-engine before making one stronger.
- **Zoom.** Two fingers on two buttons zoom a page, and the board, which takes every touch, then cannot pinch it back. So everything in the game and in a dialog is `touch-action: none`, or `pan-y` where it scrolls (`ui/base/base.css`), and Safari's `gesturestart` is stopped. A page that is zoomed all the same gets `data-zoomed` and gives way again. The grown-ups corner and the privacy page may zoom. A new thing that scrolls has to be added to the `pan-y` rule.
- **Drawing on iOS.** `touch-action: none` on the canvas, `setPointerCapture`, and no long-press menu. `touchmove` is stopped too: `touch-action` does not stop a fling, and the tap after a quick swipe, on a button also, only ends it. Swiping from the left edge goes back: keep lights and lanterns 0.45 away from the edge.
- **The hook is weaker than the checks.** The pre-commit hook does not run the browser-support lint. `npm run verify` has to end with exit code 0 by itself.
- **CI.** Node 22 there and here. Time limits in tests run only on a local machine.
- **The browser test takes long.** The workflow shares its files out over eight runners, one file at a time on each. With files side by side the long runs missed their waits: browsers slow each other, and below ten pictures a second the game also falls behind the clock (pips-engine `app/loop.js`). One share of it: `node --import pips-engine/testing/register.mjs --test --test-concurrency=1 --test-shard=1/8 tests/e2e/*.e2e.mjs`, after `npm run build`.
- **A brush note carries MIDI 60.** Tests for "in key" skip notes without a pitch.

## 6. Where code comes from

Take Pip's Wind-Ups at the newest commit of its branch `main`. This list was made at `5d81e1e` (2026-12-22). **Write the commit you copied from in your report.** Remove what this game does not use; `npm run deadcode` finds the rest.

| From Wind-Ups | Use |
| --- | --- |
| `package.json`, lock file, `vite.config.js`, `.oxlintrc.json`, `.fallowrc.json`, `.githooks/`, `.github/workflows/deploy.yml`, `tools/{lint-rules,license}/`, `tools/{compat-lint,check-licenses}.mjs`, `public/unsupported.js`, `src/polyfills.js`, `tests/{tooling,helpers}/` | As it is, with the names changed. Since 2026-12-28 the jobs of the workflow are pips-engine's (`.github/workflows/game.yml`), and `deploy.yml` calls them. Since 2026-12-28 the workflow's jobs and the checks in `tools/` are pips-engine's (`.github/workflows/game.yml`, `tools/check/`): what stays here names them |
| `src/i18n/`, `src/ui/base/`, `src/shared/{pace,play-time,settings}.js` | As it is |
| `src/render/engine/` | As it is. `tone.js` and the highlight on shiny things may have become better in the meantime |
| `src/render/pip/`, `tools/pip-fox/` | Since 2026-12-26 the fox on four legs is not copied: he comes from [pips-engine](https://github.com/taurgis/pips-engine) (`pips-engine/fox/`), pinned to a commit in `package.json`, as do the model shapes and the soft-toy look (`render/engine/geo.js` and `materials.js` pass them on). A change to him is made in the engine, with its tests and `npm run pip`. `render/pip/Pip.js` and `ahead.js` pass him on, asking for `steady`: he moves in equal small steps, the same on a slow device. He starts nothing by himself while the child draws (`hush`), and answers a finger on him (`poke`, `Board.poke`). The flat Pip on the icon and the drawings is the engine's too (`pips-engine/ui/pip-face/`, used by `tools/brand/art.mjs`). How he moves like a real fox, 2026-12-25, is the same in every game: [research/fox-motion.md](research/fox-motion.md) |
| `src/platform/`, `src/app/{loop,warm-up,merge-saves,preferences,recovery,crash,play-time,evening,button-sound,startup-error,test-hook}.js` | Nearly as it is |
| `src/app/{state,game,menus}.js` | The shape. The contents follow this game's rules |
| `src/audio/` | The engine, without the part that made up a tune, since every theme has a written one; tunes and themes from `reference/music/`; own effects. Since 2026-12-26 the engine part is not a copy any more: it comes from [pips-engine](https://github.com/taurgis/pips-engine), at the commit in `package.json` |
| `src/ui/settings/`, `src/ui/prompts/` | Nearly as it is, texts included |
| `src/ui/{home,play}/` | The shape of the start screen, the bubble, the card, `room-end.js`, `card-rest.js` (since 2026-12-29 pips-engine's `ui/play/rest.js`); not the rooms, the shelf or the toys |
| `src/render/scene/{timeline,effects,prepare,fit,scenery}.js`, `src/render/rooms/{kit,anchors}.js` | The method |
| `tools/{brand,privacy}/`, `tools/sound-levels.mjs`, `tests/e2e/` | The method |

From Pip's Pocket Forts, only through Wind-Ups. Its `BoardScene.js`, `ui.js`, `main.js` and `styles.css` are too large to copy.
