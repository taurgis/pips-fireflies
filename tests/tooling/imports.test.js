/** The import rules of docs/architecture.md section 3. */
import { importRules } from 'pips-engine/testing/code-rules.js';
import { repo } from '../helpers/files.mjs';

/** What each part of src/ may import, besides itself. main.js and app/ may import everything. */
const SHARED = ['core/', 'levels/', 'i18n/', 'shared/', 'contracts.js'];
const RULES = {
  core: [],
  levels: [],
  i18n: [],
  shared: [],
  render: SHARED,
  audio: SHARED,
  platform: SHARED,
  input: SHARED,
  ui: ['ui/base/', 'i18n/', 'shared/', 'contracts.js'],
};
const PACKAGES = { i18n: ['pips-engine/i18n/'], ui: ['pips-engine/ui/'], shared: ['pips-engine/look/pace.js', 'pips-engine/platform/', 'pips-engine/shared/', 'pips-engine/ui/settings/choices.js'], render: ['three', 'pips-engine/'], audio: ['pips-engine/audio/'], platform: ['pips-engine/platform/', '@sentry/', 'virtual:pwa-register'], input: ['pips-engine/input/', 'pips-engine/platform/zoom.js'], app: ['three', 'pips-engine/'] };

importRules({ repo, table: { rules: RULES, packages: PACKAGES } });
