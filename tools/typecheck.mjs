/**
 * Type check (`npm run typecheck`): src/contracts.js, src/contracts-sound.js and every file that
 * names one of them, with the JSDoc types of the contract. Other files are read for their
 * types, but their own mistakes are not reported, so code taken from the other
 * Pip games stays as it is until it uses a contract.
 */
import { readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const config = ts.readConfigFile(resolve(root, 'tsconfig.json'), ts.sys.readFile);
const { options, fileNames, errors } = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
const program = ts.createProgram(fileNames, options);

const checked = fileNames.filter((file) => /\/src\/contracts(-sound)?\.js$/.test(file)
  || /contracts(-sound)?\.js/.test(readFileSync(file, 'utf8')));
const found = [
  ...errors,
  ...program.getOptionsDiagnostics(),
  ...program.getGlobalDiagnostics(),
  ...checked.flatMap((file) => {
    const source = program.getSourceFile(file);
    return [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)];
  }),
];

if (found.length) {
  console.error(ts.formatDiagnostics(found, {
    getCurrentDirectory: () => root,
    getCanonicalFileName: (file) => relative(root, file),
    getNewLine: () => '\n',
  }));
  process.exit(1);
}
console.log(`TYPE CHECK OK: ${checked.length} files that use src/contracts.js`);
