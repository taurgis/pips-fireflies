/** @file Putting a node where `place.js` says, and reading back how it lies there. */

/** @param {HTMLElement} node @param {import('./place.js').Spot} spot */
export function setSpot(node, { left, right, top, maxWidth, stacked = false }) {
  node.style.left = left === null ? 'auto' : `${left}px`;
  node.style.right = right === null ? 'auto' : `${right}px`;
  node.style.top = top === null ? '' : `${top}px`;
  node.style.maxWidth = `${maxWidth}px`;
  node.classList.toggle('play-bubble--stacked', stacked);
}

/** Whether two things on the screen lie over each other. */
export function overlap(a, b) {
  const one = a.getBoundingClientRect();
  const other = b.getBoundingClientRect();
  return one.left < other.right && other.left < one.right && one.top < other.bottom && other.top < one.bottom;
}

/** Whether the buttons of a card stand in more than one row. */
export const wrapped = (node) => {
  const choices = node.querySelector?.('.play-choices');
  const rows = new Set([...(choices?.children ?? [])].map((child) => child.offsetTop));
  return rows.size > 1;
};
