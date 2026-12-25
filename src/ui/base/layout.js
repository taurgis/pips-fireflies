/** Space the play screen's buttons take, from the CSS variables and the safe areas. */

/** The padding that a style sheet makes of this value. */
function padding(value) {
  const probe = document.createElement('div');
  probe.style.cssText = `position:fixed;visibility:hidden;pointer-events:none;padding:${value}`;
  document.body.appendChild(probe);
  const style = window.getComputedStyle(probe);
  const read = {
    top: parseFloat(style.paddingTop) || 0,
    right: parseFloat(style.paddingRight) || 0,
    bottom: parseFloat(style.paddingBottom) || 0,
    left: parseFloat(style.paddingLeft) || 0,
  };
  probe.remove();
  return read;
}

/** What a camera or a rounded corner take at each edge. */
export const readSafe = () => padding('var(--safe-top) var(--safe-right) var(--safe-bottom) var(--safe-left)');

/** @returns {import('../../contracts.js').Insets} */
export function readInsets() {
  return padding('calc(var(--hud-top) + var(--safe-top)) calc(var(--hud-side) + var(--safe-right)) '
    + 'calc(var(--hud-bottom) + var(--safe-bottom)) calc(var(--hud-side) + var(--safe-left))');
}
