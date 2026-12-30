# Working on Pip's Fireflies

The game is built: the packages of `docs/plan.md` are done, and that plan and `docs/progress/` are the record of the build. For a change, read this, then [`docs/how-to.md`](docs/how-to.md), then the documents it points to. For a new package (such as CT after the child test), also read its place in `docs/plan.md`, its lines in `docs/lessons.md` and the reports it builds on. You do not need any other conversation.

## Set up and commands
Node 22. Plain JavaScript with JSDoc types, built with Vite, for Safari/iOS 15.

| Command | What it does |
| --- | --- |
| `npm ci` | install; this also turns on the pre-commit hook (`npm run quick`) |
| `npm run dev` | the game on this machine |
| `npm run quick` | lint, types, dead code and the tests of what changed |
| `npm run verify` | all checks and the production build |
| `npm test` | the unit tests alone |
| `node --import pips-engine/testing/register.mjs --test tests/<folder>/<file>.test.js` | one test file |
| `npm run levels check` | every level is accepted (part of `verify`) |
| `npm run e2e` | the game in a real browser (`npx playwright install chromium` once) |
| `npm run screens` | the screens on a phone and a tablet |

## The engine
Much of the code comes from [pips-engine](https://github.com/taurgis/pips-engine), which the Pip games share; `package.json` pins the commit. The skill `using-pips-engine` (in `.agents/skills/`, and in `.claude/skills/` for Claude Code) says what comes from it and where a change belongs: read it before you touch anything that imports from `pips-engine`. Never edit `node_modules/`.

The skill is installed from the engine with [forward-nexus](https://www.npmjs.com/package/forward-nexus): do not edit it here. `npx forward-nexus@3 update -y` takes the newest text.

## The game in four lines
- Draw a line for every firefly, as long as you like. Tap Go, and all lights leave at the same moment, equally fast.
- A lantern lights up when the lights it wants are there nearly together. All lanterns lit: solved.
- While you draw, the other lights fly along on their own lines. So you see where everybody is.
- After a miss all lines stay. The exact rules are in `docs/design.md` sections 3 and 4; `docs/reference/ideas/rules.mjs` is a tested reference.

## Rules that are never negotiable
1. No ads, tracking, accounts, or runtime requests to other servers. The only exception is crash reports, which are off until an adult turns them on.
2. No timers, lives, streaks, "come back tomorrow", or anything that punishes trying. A lasting reward comes only for a real achievement, never for every level.
3. Colour is never the only signal. Which light, which lantern, asleep and "can go" are also readable from shape.
4. Runs on Safari/iOS 15 and an iPad Air 2. See the budgets in `docs/architecture.md`.
5. `src/core/`, `src/levels/` and `src/shared/` import no DOM, no Three.js and no `Math.random()`.
6. Only `src/platform/store.js` touches `localStorage`. Never call `localStorage.clear()`: the other Pip games live on the same origin.
7. Every text on screen is a message key. No loose strings. Every page says `translate="no"` and has `<meta name="google" content="notranslate">`: the game has its own languages, and a browser that translates it garbles them.
8. Checked strictly, played kindly. A level is only accepted by `npm run levels check`, and a shaky finger never decides.

## This repository is public
- No names or addresses of people, no links to conversations, projects or private files, in code, documents, commits or comments. The only names are the author in `LICENSE`, the attribution lines of a commit, and the person responsible on the privacy page: the owner chose that, and it stands in `tools/privacy/page.html` and nowhere else.
- No doubts about names or brands. Put such a question to the owner.
- The tunes come from AI-made tracks. README and `THIRD_PARTY_NOTICES.txt` say so, and must keep saying so.
- No recordings, downloaded models or pictures of others. No screenshots or measurements, except the pictures of the game that `npm run images` takes, for the README and the install window.

## How we work
- `src/contracts.js` leads. If the contract is wrong, change it in a small commit of its own, before the code that uses it.
- Each feature keeps its own CSS file and its own messages file. There is no shared stylesheet to append to.
- Keep files under 400 lines. Split by responsibility before you pass that.
- Every change to the game goes to `main` through a pull request. Nothing is pushed to `main` directly, and `main` is what is live: a merge that changes more than documents publishes the game.

## Changing the game
More than one conversation may work on the game. Work in your own clone.
1. `git fetch origin main`, then start a branch from `origin/main`.
2. Commit only what your change touches. Name the files in `git add`; do not use `git add -A`.
3. `npm run verify`, after rebasing on the newest `origin/main`.
4. Push the branch and open a pull request to `main`.
5. The checks on GitHub run on the pull request (one that changes only documents starts none). Merge only when they are green.
6. After the merge, look at the checks and the publish step on `main`. If something is red or broken, fix it or revert it with a new pull request before anything else.

- Keep pull requests small, each leaving the game working.
- Never force-push `main`, and never rewrite a commit that is on it.
- Start commit messages with what they are about: `levels: ...`, `CT: ...`.
- `develop` is where the game was built. Nothing is published from it any more.

## The report of a new package: `docs/progress/XX.md`
It holds, in this order:
1. `Status: done`, or what is missing.
2. How you checked each "Done when" line.
3. How you met your lines in `docs/lessons.md`.
4. What you did not check.
5. What would also suit the other Pip games, in one or two lines.

## Before you call a change done
- The pre-commit hook runs `npm run quick`: lint, types, dead code and the tests that belong to what changed (the folder of the same name in `tests/`, and every test that imports a changed file). `npm run verify` and GitHub run everything.
- `npm run verify` is green. Never skip, weaken or delete a test to get there.
- If you changed a screen, the board or `app/`, `npm run e2e` is green too.
- For anything visible, take screenshots at 375x667 and 1024x768, and look at them. Show them in your conversation, not in the repository.
- State what you did not check. A phone-sized browser is not a phone, draw calls are not frames per second, and a simulated child is not a child.
- Update the document your change makes wrong, in the same pull request. In `docs/research/`, keep what was found and add what changed.

## Code from Pip's Wind-Ups
This game began as a copy of `https://github.com/taurgis/pips-wind-ups`, MIT, by the same author. `docs/architecture.md` section 6 records what came from where. What the games share now lives in pips-engine (see "The engine" above): a change to it is made there, and it is not copied from another game.
