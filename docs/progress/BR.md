# BR: Name, icon and first picture

**Status: done.** The owner chose this icon from three.

The icon is Pip's face from the front with a firefly off to the top right, which leaves the line it flew behind it as dots, on a flat night indigo (`#353c82`). The first version had the firefly above his head. The name is "PIP'S FIREFLIES" drawn as outlines, with a lantern for the first I and the yellow line of the other games under it. Both are in `tools/brand/` and `npm run images` draws everything from there. The method is that of `tools/brand/` in Pip's Wind-Ups, branch `develop`, commit `365d893`.

## Done when

| Line | How it was checked |
| --- | --- |
| The icon is clear at 48 px and in a round cut | Looked at it at 48 px, and at the maskable icon cut to the circle a launcher keeps: firefly, dots, ears and scarf stay inside |
| Launch pictures for iOS | 48 pictures of the loading screen, for 24 screen sizes upright and on their side, linked in `index.html`. One was looked at |
| All pictures come out of one command | `npm run images`: five icons, `favicon.svg`, the launch pictures and the drawings and links in `index.html`. `tests/brand/art.test.js` fails when `index.html` no longer matches |

Screenshots at 375x667, 320x568, 667x375, 768x1024 and 1024x768 of the start screen, and of the loading screen and the old-browser screen, were looked at. `npm run verify` and `npm run e2e` are green.

## Lessons

| Line | How it is met |
| --- | --- |
| The name is a drawing of outlines with the game's emblem, not text in a font | `tools/brand/name.mjs` and the lantern in `art.mjs`. The heading keeps its words for a screen reader |
| Loading screen with Pip, in the game's colours, from the first byte | In `index.html`, before any script: Pip with the firefly, whose light breathes, and the name |
| Launch images for iOS, an icon with Pip's face from the front and the game's object on a flat colour | See above |

## Not checked

- No real iPhone, iPad or Safari: installing, the icon on a home screen and the launch pictures.
- Whether a child reads the lantern as an I.

## Files of others that changed

The name on the screens needed `src/ui/base/brand.{js,css}`, `src/ui/home/start.js` and `home.css`. `package.json` has the new script and the README names it. The map and the message screens show the new firefly through `pipEmblem()`.

## For the other Pip games

A test that compares `index.html` with what the brand tool draws catches a drawing that was changed in one place only.
