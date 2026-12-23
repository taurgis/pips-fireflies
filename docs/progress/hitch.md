# The first level of a visit hitched on an old iPad

Status: done in the code. Not yet tried on the iPad again.

The report: loading is quick, but the first level that is opened stutters.

## What caused it

Found with the built game in Chromium, processor four times slower, by noting which program and draw state is used for the first time, and by comparing the first opening with the second.

1. **Programs that nobody had drawn yet.** The warm-up compiles all programs and draws each part of the first level once. But a pool of figures with nobody in it, and a line that is not drawn, have nothing to draw, so their programs were still unused: nine of them had their first draw as the level opened. A graphics driver does much of its work at the first draw.
2. **The echo of the sound, with sound on.** The first tap of a visit made the whole impulse response of the reverb at once.

## What was changed

| Change | Where |
| --- | --- |
| The warm-up draws every mesh once, alone, one per step; an empty pool draws one figure and an empty line one triangle | `Engine.warm`, `BoardScene.prepare` |
| The reverb is made after the first tap, a few milliseconds at a time, while nothing moves; the tools still make it at once | `audio/music/reverb.js`, `buildGraph`, `audio/index.js`, with a test |

## How it was checked

No program or draw state is used for the first time any more as level 1 opens. In the same measurement the longest step of the first opening went from several times that of the second to less than twice, with sound on; with sound off the two are about the same. The longest steps on the start screen did not get longer. `npm run verify` and `npm run e2e` are green.

## Not checked

The iPad itself, and Safari. A software renderer is not its graphics chip, so how much is gained there is not known. What is left of the first tap is the browser making its audio context.

## What suits the other Pip games

- After compiling, draw each mesh once on its own behind the start screen, and give an empty instance pool or an empty draw range something to draw for that one picture. Check it by listing the programs that are drawn for the first time when a level opens.
- Do not build sound data in the first tap: make it in small bits afterwards.
