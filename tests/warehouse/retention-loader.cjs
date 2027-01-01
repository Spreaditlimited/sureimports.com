const fs = require('node:fs'),
  path = require('node:path'),
  ts = require('typescript');
const cache = new Map();
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file);
  const exports = {};
  cache.set(file, exports);
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  new Function('exports', 'require', code)(exports, (id) =>
    id === 'server-only'
      ? {}
      : id.startsWith('@/')
        ? load(id.slice(2) + '.ts')
        : id.startsWith('.')
          ? load(path.resolve(path.dirname(file), id + '.ts'))
          : require(id),
  );
  return exports;
}
module.exports = load;
