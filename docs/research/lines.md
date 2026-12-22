# What a drawn line looks like: research

Researched and tried out on 2026-12-22. The result is in [../design.md](../design.md) section 9 and in `src/render/lines/`.

**How to read this.** *Makers' advice* is experience, not a study. *Tried out* is what we saw in our own pictures. *Inferred* is our conclusion. No child has seen these lines yet.

## 1. The question

The first lines were flat bands of one colour with white dots, and both ends were cut off nearly straight. They worked, but they looked like a drawing program, not like the path of a light. And two lines differed only by colour, against rule 3 of this repository.

What a line has to do, whatever it looks like:
- Say whose it is, also without colour. Say how far a light has flown at any place, because comparing distances is the whole game.
- Say which way it goes, and have an end that invites a finger to go on.
- Stay clear where lines cross, on dark grass as well as on snow.
- Cost an old iPad no frames.

## 2. What others do

| Finding | Source | What it means here (inferred) |
| --- | --- | --- |
| On photographs with a long exposure, fireflies draw soft trails with bright spots at equal distances, one for each flash | [Colossal on firefly photography](https://www.thisiscolossal.com/2013/06/long-exposure-photographs-of-fireflies-in-the-forests-of-nagoya-city-by-yume-cyan/) | Bright marks at every step suit the subject, so the counting marks need not be a foreign element |
| Two kinds of firefly in Japan: one draws long, calm trails, the other gives short flashes | [Canon on photographing them](https://snapshot.asia.canon/en/article/stunning-starscapes-photographing-glowing-fireflies-under-a-sky-full-of-stars) | A calm, whole ribbon and loose sparks are both true to nature |
| A trail got better by making it calmer, without places where it pinches, and with a darker edge that keeps it readable | [Devlog of Trifoil, "Evolution of the tail effect"](https://andrew-jones.itch.io/trifoil/devlog/253187/log-9-evolution-of-the-tail-effect) (makers' advice) | Dark edge, even width, no wild movement |
| Lines of a transport puzzle stay readable through strong colours together with shapes | [Mechanics of Magic on Mini Metro](https://mechanicsofmagic.com/2023/04/22/visual-design-of-games-mini-metro/) (makers' advice) | Give every line the shape of its light |
| Round ends, dashes and joints can be worked out in a shader from the distance along and across a line | [Journal of Computer Graphics Techniques 2 (2), paper 8](https://jcgt.org/published/0002/02/08/) | Round ends need no extra triangles |

## 3. Four styles, tried on a playable board

| Style | What it is | Chosen? |
| --- | --- | --- |
| **Light ribbon** | A smooth ribbon that starts narrow and ends in a knob, with the light's shape at every step | **Yes, by the owner** |
| Garland | A thin cord with a little lamp at every step | No. Friendly, but the cord is thin on a phone |
| Stardust | Loose sparks that grow denser towards the end | No. The most like a real trail, but the hardest to follow at a crossing, and the slowest |
| Comets | A chain of drops that point the way | No. Shows the direction best, but is restless with four lines |

In all four the dots became the shape of the light, the end became round, and a later line lay on top.

## 4. What we learned while building

- **Paint the glow, do not add it.** Red light added to green grass looks yellow, and on snow it vanishes.
- **Bends.** A strip that is wider than the bend is sharp folds over itself, and a see-through glow then shows rays. The glow stops where two rows of the strip would meet.
- **Corners.** The picture rounds sharp corners, about a tenth of a unit at most in a corner of 90 degrees. The steps are still counted along the real path, so the shapes stay honest.
- **Order instead of height.** First every part of a line had its own depth. In a hairpin two parts came so close that dark specks showed. Now the triangles are written in the order in which they have to be painted: the dark edge a step and a half ahead of the light. No depth, no specks.
- **Whole numbers in a shader.** A whole number passed from the vertices arrives as a hair less. Round it, or 3 becomes 2 here and there.
- **`Math.atan2(0, -0)` is half a circle.** That cut the light off at the end of lines that ran to the upper left.
- **Marks are placed by position**, not by the distance along the strip, or a bend squeezes them.

## 5. Not proven

- Whether an iPad Air 2 keeps its frames. In the try-out, with a renderer in software, four long lines cost about four times as much as the flat ones did. Battery saver therefore leaves out the glow.
- Whether children count the shapes, or use the wave to see the direction.
- Whether the wave distracts. If so: `LINE.wave` in `style.js`.
