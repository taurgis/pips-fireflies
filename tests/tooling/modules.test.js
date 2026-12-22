/** Every module of docs/architecture.md section 2 exists and keeps its interface. */
import test from 'node:test';
import assert from 'node:assert/strict';

const MODULES = {
  'core/path.js': ['dist', 'lengths', 'length', 'at', 'free', 'extend', 'smooth'],
  'core/flight.js': ['fly'],
  'core/miss.js': ['explain'],
  'core/session.js': ['createSession'],
  'core/solver.js': ['study'],
  'core/help.js': ['nextHelp'],
  'core/feats.js': ['createVisit', 'earn'],
  'shared/campaign.js': ['partOf', 'placeOf', 'levelAt', 'isOpen', 'nextLevel', 'otherLevel'],
  'render/engine/Engine.js': ['createEngine'],
  'render/figures/firefly.js': ['createFireflies'],
  'render/figures/lantern.js': ['createLanterns'],
  'render/figures/hedgehog.js': ['createHedgehogs'],
  'render/figures/flower.js': ['createFlowers'],
  'render/lines/index.js': ['createLines', 'createSigns'],
  'render/places/index.js': ['placeFor'],
  'render/scene/BoardScene.js': ['createBoard'],
  'render/stage/StageView.js': ['createStage'],
  'input/DrawInput.js': ['createDrawInput'],
  'ui/play/index.js': ['createPlayUi'],
  'ui/home/index.js': ['createHome'],
  'ui/settings/index.js': ['createSettings'],
  'ui/prompts/index.js': ['createPrompts'],
  'audio/index.js': ['createAudio'],
  'audio/read-aloud.js': ['createReader'],
  'platform/store.js': ['loadStore', 'saveStore', 'exportSave', 'importSave', 'resetProgress', 'storageWorks'],
  'platform/install.js': ['createInstall'],
  'platform/play-limits.js': ['addPlayTime', 'finishLevel', 'grantExtraTime'],
  'platform/crash-reports.js': ['crashReportsAvailable', 'setCrashReports', 'watchForCrashes'],
  'platform/back-navigation.js': ['createBackNavigation'],
  'platform/pwa.js': ['registerPwa'],
  'app/state.js': ['createState'],
  'i18n/index.js': ['t', 'setLocale', 'detectLocale', 'registerMessages', 'onLocale'],
};

for (const [path, names] of Object.entries(MODULES)) {
  test(`${path} exports ${names.join(', ')}`, async () => {
    const module = await import(`../../src/${path}`);
    for (const name of names) assert.equal(typeof module[name], 'function', name);
  });
}
