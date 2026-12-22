/** Work shared over one thread per core: one job at a time each. */
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';

export const WORKERS = Math.max(1, availableParallelism());

export function createPool(size = WORKERS) {
  const idle = [];
  const waiting = [];
  const workers = Array.from({ length: size }, () => {
    const worker = new Worker(new URL('worker.js', import.meta.url));
    const slot = { worker, done: /** @type {((value: any) => void) | null} */ (null), fail: /** @type {((error: Error) => void) | null} */ (null) };
    worker.on('message', (answer) => {
      const { done, fail } = slot;
      next(slot);
      if (answer.error) fail?.(new Error(answer.error));
      else done?.(answer.value);
    });
    worker.on('error', (error) => slot.fail?.(error));
    idle.push(slot);
    return slot;
  });

  function next(slot) {
    const job = waiting.shift();
    if (!job) {
      idle.push(slot);
      return;
    }
    slot.done = job.done;
    slot.fail = job.fail;
    slot.worker.postMessage(job.message);
  }

  return {
    /** @returns {Promise<any>} */
    run(/** @type {{ job: string, [key: string]: any }} */ message) {
      return new Promise((done, fail) => {
        waiting.push({ message, done, fail });
        const slot = idle.pop();
        if (slot) next(slot);
      });
    },
    close: () => Promise.all(workers.map(({ worker }) => worker.terminate())),
  };
}
