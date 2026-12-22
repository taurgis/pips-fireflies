/**
 * @file The save. A stand-in that keeps it in memory only; package P1 writes the
 * real one, the only code that may touch `localStorage`.
 */

const fresh = () => ({
  solved: [], feats: [], newest: null, help: {}, muted: true, soundChosen: false, locale: null,
  calm: false, readAloud: false, leftHanded: false, quality: 'auto', crashReports: false,
});

let kept = fresh();

export const loadStore = () => ({ ...kept });
export function saveStore(save) {
  kept = { ...save };
  return true;
}
export const exportSave = () => JSON.stringify(kept);
export const importSave = () => ({ status: 'invalid', save: null });
export function resetProgress(save) {
  kept = { ...save, solved: [], feats: [], newest: null, help: {} };
  return { ...kept };
}
export const storageWorks = () => false;
