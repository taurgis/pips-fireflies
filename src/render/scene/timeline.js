/**
 * @file Things that take time on the board: a glide, a wait, a wave of figures.
 * Each has a key; a new one with the same key takes its place. Time comes from
 * `update`, never from a clock. A step that throws is dropped, and what waits
 * for it goes on.
 */

/** @typedef {{ t: number, seconds: number, step: ((k: number) => void) | null, resolve: () => void }} Job */

/** @param {(error: unknown) => void} report */
export function createTimeline(report) {
  /** @type {Map<string|symbol, Job>} */
  const jobs = new Map();

  /** False when the step threw: that job is over. */
  function take(/** @type {Job} */ job, /** @type {number} */ k) {
    try {
      job.step?.(k);
      return true;
    } catch (error) {
      report(error);
      return false;
    }
  }

  function end(/** @type {string|symbol} */ key, /** @type {Job} */ job) {
    if (jobs.get(key) === job) jobs.delete(key);
    job.resolve();
  }

  return {
    /**
     * `step(k)` gets 0 to 1 over `seconds`. Resolves when it is over, stopped or skipped.
     * @param {string|symbol} key @param {number} seconds @param {((k: number) => void) | null} [step]
     * @returns {Promise<void>}
     */
    run(key, seconds, step = null) {
      this.stop(key);
      return new Promise((resolve) => {
        jobs.set(key, { t: 0, seconds, step, resolve });
      });
    },
    /** End without taking the last step. @param {string|symbol} key */
    stop(key) {
      const job = jobs.get(key);
      if (job) end(key, job);
    },
    /** Everything jumps to its end. */
    skip() {
      for (const [key, job] of [...jobs]) {
        take(job, 1);
        end(key, job);
      }
    },
    /** @param {number} dt seconds */
    update(dt) {
      for (const [key, job] of [...jobs]) {
        if (jobs.get(key) !== job) continue;
        job.t += dt;
        const k = job.seconds > 0 ? Math.min(1, job.t / job.seconds) : 1;
        if (!take(job, k) || k >= 1) end(key, job);
      }
    },
    /** @param {string|symbol} key */
    has: (key) => jobs.has(key),
    get busy() { return jobs.size > 0; },
  };
}
