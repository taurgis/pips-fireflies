/** Every text that Pip can have in his bubble, in all sixteen languages, as parts: words and names of lights. */
import coach from '../../src/ui/play/coach-messages.js';
import { IDEAS } from '../../src/ui/play/ideas/index.js';
import asia from '../../src/ui/play/ideas/messages-asia.js';
import middle from '../../src/ui/play/ideas/messages-middle.js';
import west from '../../src/ui/play/ideas/messages-west.js';
import play from '../../src/ui/play/messages.js';

const leaves = (node, key = '') => (typeof node === 'string' ? [[key, node]]
  : Object.entries(node ?? {}).flatMap(([name, child]) => leaves(child, name)));

/** @returns {{ lang: string, parts: { text: string, light: boolean }[] }[]} */
export function bubbleTexts() {
  const others = { ...west, ...middle, ...asia };
  return Object.keys(coach).flatMap((lang) => {
    const ideas = IDEAS.map((idea) => idea.messages[lang] ?? others[lang][idea.name]);
    // What a level says after it is solved stands on the card, not in the bubble.
    const lines = [coach[lang], ...ideas].flatMap((set) => leaves(set)).filter(([key]) => key !== 'win');
    const texts = [...lines.map(([, text]) => text), play[lang].lastOne, play[lang].tired, play[lang].hooray];
    const colors = Object.values(play[lang].color);
    const longest = colors.reduce((a, b) => (b.length > a.length ? b : a));
    // A name of a light stands with its shape before it (ui/play/line.js).
    return texts.map((text) => ({
      lang,
      parts: text.split(/(\{\w+\})/).filter(Boolean).map((part) => (part.startsWith('{') ? { text: longest, light: true } : { text: part, light: false })),
    }));
  });
}
