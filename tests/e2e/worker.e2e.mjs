/**
 * The very first visit: the page that brought the worker is not closed or
 * reloaded, and the network goes. What it had not loaded yet still comes.
 *
 * The name sorts last on purpose: GitHub deals the files out to its jobs in order,
 * and a new name in the middle put the heaviest ones together in one job.
 *
 * The test is pips-engine's test kit.
 */
import { workerTests } from 'pips-engine/testing/browser/worker.mjs';

workerTests();
