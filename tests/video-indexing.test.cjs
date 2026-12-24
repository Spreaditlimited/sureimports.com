const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
function load(file, deps = {}) {
  const m = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  }).outputText;
  new Function('require', 'module', 'exports', code)(
    (id) => (id in deps ? deps[id] : require(id)),
    m,
    m.exports,
  );
  return m.exports.default;
}
test('company film is discoverable in initial HTML without JavaScript or a click', () => {
  const Film = load('components/home/about-us/CompanyFilm.tsx', {
    './AboutCompany.module.css': {},
  });
  const html = renderToStaticMarkup(
    React.createElement(Film, {
      youtubeId: '8tWEb3sztlQ',
      title: 'Company story',
    }),
  );
  assert.match(html, /<iframe/);
  assert.match(html, /youtube-nocookie.com\/embed\/8tWEb3sztlQ/);
  assert.doesNotMatch(html, /autoplay=1|<button/);
  assert.equal(
    renderToStaticMarkup(
      React.createElement(Film, {
        youtubeId: 'invalid',
        title: 'Company story',
      }),
    ),
    '',
  );
});
test('crawlable buying-guide player is present in initial HTML even with a custom poster', () => {
  const Frame = load('components/uix/YouTubeFrame.tsx', {
    './YouTubePosterPlayer': () =>
      React.createElement('div', { 'data-poster-player': true }),
  });
  const props = {
    videoId: '5nhM9Vv1V8M',
    title: 'Buying guide',
    poster: '/videos/buy-from-china-thumbnail.png',
  };
  const html = renderToStaticMarkup(
    React.createElement(Frame, { ...props, loadImmediately: true }),
  );
  assert.match(html, /<iframe/);
  assert.match(html, /autoplay=0/);
  assert.match(html, /loading="eager"/);
  const legacy = renderToStaticMarkup(React.createElement(Frame, props));
  assert.match(legacy, /data-poster-player/);
  assert.doesNotMatch(legacy, /<iframe/);
});
