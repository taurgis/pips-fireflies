# GF Winning is a party, a touch is answered, no hard cuts

## Status
Done: GF1 to GF4 of [pips-engine's plan](https://github.com/taurgis/pips-engine/blob/main/docs/plan.md), step R4, on `src/feel/` of engine 0.8.0. Not tried on a device.

- A lantern that lights gets a few gold stars. After the last one there is a larger burst, from the last lantern back to the others, the camera leans in a little, the buttons step back and the card comes after about a second. A tap skips to the card.
- A tap while the lights are in the air brings them to three times the pace in under half a second, not in a demonstration and not the first time through a lesson level. Go does nothing while they fly, as before.
- A tap on nothing gets a thin ring and a tick.
- A wave goes over the screen on the way into a level, not on Go again or a step back.
- Calm motion: no burst and no lean, the card after 0.3 s, a ring that stands still, a fade for the wave, and the faster pace at once.

## "Done when"

| Line | How it was checked |
| --- | --- |
| The win | `tests/app/game-feel.test.js`, `tests/render/scene/party.test.js`; filmed on the built game in Chromium at 375 × 667 and 1024 × 768, with the clock in hand |
| Hurry | `tests/app/game-feel.test.js` |
| The answer to a touch | `tests/app/answer.test.js` |
| The wave | The browser tests wait for it before they touch the board. Seen in the film |
| No new shader programs | Counted in the film: as many after the win as before Go |

Two tests changed on purpose: the sound test lets `tick` be quieter than the other effects, and the tests of the game run the clock until the card is there.

## Lessons
The camera's lean moves the picture only: the buttons over the board are placed from the frame at rest.

## Not checked
A real iPad or iPhone, frames per second, Safari, how the tick sounds. A child.

## For the other games
The other games have the same three files: `app/ending.js`, `app/answer.js`, `render/scene/party.js`.
