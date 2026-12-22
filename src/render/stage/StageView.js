/** @file Pip on the start screen and the light jars, in one canvas. A stand-in; package H1 writes it. */

/** @typedef {import('../../contracts.js').StageView} StageView */

/** @param {HTMLCanvasElement} canvas @returns {StageView} */
export function createStage(canvas) {
  return {
    showPip() {},
    showJars() {},
    dance() {},
    setCalm() {},
    update() {},
    resize() {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    },
    dispose() {},
    lively: false,
    settled: true,
  };
}
