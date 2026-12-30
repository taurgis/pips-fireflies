/**
 * @file Two tabs, one save: the fields that both tabs may add to. Every other
 * field goes to the tab that changed it (pips-engine's `app/merge.js`).
 */

import { createMerge, mergeCounts, mergeList, mergeNumbers } from 'pips-engine/app/merge.js';
import { mergeLog } from 'pips-engine/platform/play-log.js';

export const mergeSaves = createMerge({
  counts: 'levels',
  fields: { solved: mergeNumbers, feats: mergeList, help: mergeCounts, playLog: mergeLog },
});
