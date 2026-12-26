/** A level written as it goes into a part file. */

/** @typedef {import('../../src/contracts.js').Level} Level */

const ORDER = ['id', 'role', 'dots', 'place', 'w', 'h', 'light', 'warm', 'apart', 'ticklish', 'flies', 'lamps', 'rocks', 'sleepers', 'flowers', 'plan', 'lesson'];

/** A value on one line, with the quotes and spaces of the other source files. */
function inline(/** @type {any} */ value) {
  if (typeof value === 'string') return `'${value.replaceAll('\\', '\\\\').replaceAll('\'', '\\\'')}'`;
  if (Array.isArray(value)) return `[${value.map(inline).join(', ')}]`;
  if (value && typeof value === 'object') {
    return `{ ${Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => `${k}: ${inline(v)}`).join(', ')} }`;
  }
  return String(value);
}

/** One level, indented for the list in a part file. The fields this tool does not know stay. */
export function formatLevel(/** @type {Level} */ level) {
  const keys = [...ORDER, ...Object.keys(level).filter((k) => !ORDER.includes(k))].filter((k) => level[/** @type {keyof Level} */ (k)] !== undefined);
  const head = keys.slice(0, keys.indexOf('flies')).map((k) => `${k}: ${inline(level[/** @type {keyof Level} */ (k)])}`).join(', ');
  const body = keys.slice(keys.indexOf('flies')).map((k) => `    ${k}: ${inline(level[/** @type {keyof Level} */ (k)])},`);
  return ['  {', `    ${head},`, ...body, '  },'].join('\n');
}

/** A whole file of levels, as `find` writes it and as a part file looks. */
export const formatFile = (/** @type {Level[]} */ levels, /** @type {string[]} */ comments = []) => [
  '/** @type {import(\'../contracts.js\').Level[]} */',
  'export const LEVELS = [',
  ...levels.map((level, i) => [comments[i] ? `  // ${comments[i]}` : '', formatLevel(level)].filter(Boolean).join('\n')),
  '];',
  '',
].join('\n');
