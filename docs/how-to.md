# How to change the built game

Read [AGENTS.md](../AGENTS.md) first: the rules that stay, and how a change gets to `main`. This page says where each kind of change lives and what checks it. How the parts fit together is in [architecture.md](architecture.md). `src/contracts.js` leads: change it first, in a small commit of its own.

| Change | Files | Check |
| --- | --- | --- |
| A level | `src/levels/part-NN.js`, ten in each | `npm run levels check`; look at it with `npm run levels show 37` and in the game. The rules are in [level-plan.md](level-plan.md) section 3 |
| A new board for a level | `npm run levels find 37 -- --count 20` | the same |
| A text | the `messages*.js` beside the feature, all 16 languages | `tests/i18n/` refuses a missing key. Look at it at 320x568, upright, and at 1024x521, a tablet on its side. French keeps a normal space before ! ? : ; (`t()` stops the break there); give a long Japanese title a space between its phrases |
| Rules of the flight and the help | `src/core/` | `tests/core/`, `npm run levels check` |
| A new idea | `src/core/`, `tools/levels/ideas.js`, `src/render/figures/`, `src/render/scene/ideas/`, `src/ui/play/ideas/`, one line in each `index.js` | architecture.md says which form an idea has. Its first level needs a lesson |
| Where the buttons, the bubble and the card stand | `src/ui/play/{play.css,place.js}`, `src/ui/base/variables.css`. `sideways` in `place.js` and the media queries in the CSS ask the same question: change both | `tests/ui/play/` |
| Start screen, night map, jars | `src/ui/home/`, `src/ui/base/` | `tests/ui/home/` |
| The place behind the start screen | `src/render/land/` (what lies far off), `src/render/places/around.js` and `home` in a place's recipe (ground and things round Pip), `src/render/stage/{garden,print}.js` | `tests/render/stage/`, `tests/e2e/start.e2e.mjs` (the name stays readable). Look at all eight, on a tablet and a phone |
| A new place | a recipe in `src/render/places/` with its `home` and `look` (how the board stands out: architecture.md section 4), one line in `places/index.js`, and a land in `src/render/land/recipes.js` | `tests/render/`, `tests/e2e/start.e2e.mjs` |
| Settings, the grown-ups corner, the dialog, the sum, the cards, languages | Mostly pips-engine's (`ui/`, `i18n/`): a change there is a change of the engine. Here: what this game says its own way (`own-messages.js`), the look (`ui/settings/{settings,corner,volume}.css`) and what `src/ui/` hands the engine | `tests/ui/`; a new engine version: `npm run compare:screens` in the engine |
| What "How it is going" says of this game | `src/app/progress.js` and its words in `progress-messages.js`; the page itself is pips-engine's | `tests/app/progress.test.js` |
| What happens in a level | `src/app/game.js`, `src/input/` | `tests/app/`, `tests/input/` |
| The privacy page | `tools/privacy/`: who is responsible in `page.html`, the texts in `west.html`, `middle.html` and `asia.html`. A change of what is kept or sent changes all 16 and the date | `tests/tooling/privacy-page.test.js`, `tests/e2e/privacy.e2e.mjs` |
| What the games share to test and to build a page: fakes, rules, browser tests, the script for old browsers, the manifest, icons, pictures and the sound meter | Not here: pips-engine (`testing/`, `page/`, `brand/`, `sound/`). Here: what this game says about itself, in `tests/`, `vite.config.js` and `tools/` | `npm run verify`, `npm run e2e`; a new engine version: `npm run try` in the engine |
| The save | `src/platform/store.js`, `src/app/{state,merge-saves}.js` | `tests/platform/store.test.js`. A save of before has to load |
| Figures and places | `src/render/figures/`, `src/render/places/`; see them in `tools/gallery.html` and `tools/places.html` | `tests/render/`, which holds the budgets |
| Pip | Pip himself, the model shapes and the soft-toy look are not here but in [pips-engine](https://github.com/taurgis/pips-engine): change them there, then the commit in `package.json`, and run `npm install`. Where he sits and what he turns to is `render/places/anchors.js` and `render/scene/host.js` | `tests/render/scene/gaze.test.js`. Look at him on the board and on the start screen |
| Light, colours, picture quality | `src/render/engine/`: the tone curve, where the sun of the board stands, what this game asks of the engine. Renderer, lamps, quality levels and warm-up are the shared engine's (`pips-engine/look/`): a change there is a change of the engine | `tests/render/engine/`; a new engine version: `npm run compare` in the engine |
| Sound and music | Tunes, themes and effects: `src/audio/`; listen in `tools/sounds.html`. How they are played is the shared engine's (`pips-engine/audio/`): a change there is a change of the engine | `tests/audio/`; a new engine version: `npm run compare:sound` in the engine |
| Name, icons, launch images, pictures for the install window and the README | `tools/brand/`, then `npm run images` | look at every picture |

After a change of a screen, the board or `app/`: `npm run verify`, `npm run e2e`, and pictures at 375x667 and 1024x768 that you look at.
`npm run screens` opens the start screen, the map, the jars, the settings and a level and refuses small letters, small buttons and what axe finds; GitHub runs it too, also in WebKit (`npm run screens -- webkit`).

`npm run e2e` plays the first twenty levels through the browser. After a change of the rules, the levels or the drawing, play all 200 (about a quarter of an hour, or less when four ranges run beside each other with `PIP_FROM` and `PIP_TO`):

```bash
npm run build
node --import pips-engine/testing/register.mjs --test tests/e2e/every-level.hand.mjs
```
