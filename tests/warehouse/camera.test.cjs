const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  ts = require('typescript');
const jsx = require('react/jsx-runtime');
const flush = () => new Promise((resolve) => setImmediate(resolve));
function harness(
  getUserMedia,
  onCapture = async () => true,
  deferUpload = false,
) {
  const state = [],
    refs = [],
    effects = [];
  let cursor = 0,
    refCursor = 0,
    effectCursor = 0,
    tree;
  const dialog = {
      open: false,
      showModal() {
        this.open = true;
      },
      close() {
        this.open = false;
        find(tree, (n) => n.type === 'dialog').props.onClose();
      },
    },
    video = {
      videoWidth: 1920,
      videoHeight: 1080,
      srcObject: null,
      play: async () => {},
    };
  const hooks = {
    useState(initial) {
      const i = cursor++;
      if (!(i in state)) state[i] = initial;
      return [
        state[i],
        (v) => {
          state[i] = typeof v === 'function' ? v(state[i]) : v;
        },
      ];
    },
    useRef(initial) {
      const i = refCursor++;
      return refs[i] || (refs[i] = { current: initial });
    },
    useEffect(fn, deps) {
      const i = effectCursor++,
        old = effects[i];
      if (old && deps.every((d, j) => Object.is(d, old.deps[j]))) return;
      old?.cleanup?.();
      effects[i] = { deps, fn, run: true };
    },
  };
  const exports = {};
  new Function(
    'exports',
    'require',
    ts.transpileModule(
      fs.readFileSync('components/warehouse/WarehouseCamera.tsx', 'utf8'),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
          jsx: ts.JsxEmit.ReactJSX,
        },
      },
    ).outputText,
  )(exports, (id) =>
    id === 'react'
      ? hooks
      : id === 'react/jsx-runtime'
        ? jsx
        : id === 'lucide-react'
          ? new Proxy({}, { get: (_, name) => name })
          : require(id),
  );
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { mediaDevices: { getUserMedia } },
  });
  globalThis.document = {
    createElement: () => ({
      width: 0,
      height: 0,
      getContext: () => ({ drawImage() {} }),
      toBlob: (cb) =>
        cb(new Blob(['synthetic-camera-frame'], { type: 'image/jpeg' })),
    }),
  };
  function render() {
    cursor = refCursor = effectCursor = 0;
    tree = exports.default({ disabled: false, onCapture, deferUpload });
    walk(tree, (n) => {
      if (n.type === 'dialog') n.props.ref.current = dialog;
      if (n.type === 'video') n.props.ref.current = video;
    });
    for (const effect of effects)
      if (effect.run) {
        effect.run = false;
        effect.cleanup = effect.fn();
      }
    return tree;
  }
  return {
    render,
    dialog,
    video,
    unmount() {
      for (const e of effects) e?.cleanup?.();
    },
    get tree() {
      return tree;
    },
  };
}
function walk(node, fn) {
  if (Array.isArray(node)) {
    node.forEach((n) => walk(n, fn));
    return;
  }
  if (!node || typeof node !== 'object') return;
  fn(node);
  walk(node.props?.children, fn);
}
function find(tree, predicate) {
  let found;
  walk(tree, (n) => {
    if (!found && predicate(n)) found = n;
  });
  assert(found, 'Expected camera UI element');
  return found;
}
function text(node) {
  if (Array.isArray(node)) return node.map(text).join('');
  if (typeof node === 'string') return node;
  return text(node?.props?.children || '');
}
function button(tree, label) {
  return find(tree, (n) => n.type === 'button' && text(n) === label);
}

test('camera opens video without audio; captures a JPEG for review and uploads only after explicit selection', async () => {
  let stopped = 0,
    uploads = 0,
    constraints;
  const h = harness(
    async (c) => {
      constraints = c;
      return {
        getTracks: () => [
          {
            stop() {
              stopped++;
            },
          },
        ],
      };
    },
    async (file) => {
      uploads++;
      assert.equal(file.type, 'image/jpeg');
      return true;
    },
  );
  h.render();
  button(h.tree, 'Take a photo').props.onClick();
  await flush();
  h.render();
  assert(h.dialog.open);
  assert.equal(constraints.audio, false);
  assert.equal(constraints.video.facingMode.ideal, 'environment');
  assert.equal(uploads, 0);
  find(h.tree, (n) => n.type === 'video').props.onLoadedData();
  h.render();
  button(h.tree, 'Capture photo').props.onClick();
  await flush();
  h.render();
  assert.equal(stopped, 1);
  assert.equal(uploads, 0);
  find(h.tree, (n) => n.type === 'img');
  await button(h.tree, 'Upload this photo').props.onClick();
  await flush();
  h.render();
  assert.equal(uploads, 1);
  assert.equal(h.dialog.open, false);
  h.unmount();
});
test('closing while permission is pending stops a late camera stream', async () => {
  let resolve,
    stopped = 0;
  const h = harness(
    () =>
      new Promise((r) => {
        resolve = r;
      }),
  );
  h.render();
  button(h.tree, 'Take a photo').props.onClick();
  h.dialog.close();
  resolve({
    getTracks: () => [
      {
        stop() {
          stopped++;
        },
      },
    ],
  });
  await flush();
  h.render();
  assert.equal(stopped, 1);
  assert.equal(h.dialog.open, false);
  h.unmount();
});
test('permission denial gives a clear retry/upload alternative', async () => {
  const h = harness(async () => {
    throw Object.assign(Error('Denied'), { name: 'NotAllowedError' });
  });
  h.render();
  button(h.tree, 'Take a photo').props.onClick();
  await flush();
  h.render();
  assert.match(
    text(find(h.tree, (n) => n.props?.role === 'alert')),
    /permission was not granted/,
  );
  button(h.tree, 'Retry camera');
  h.unmount();
});
test('failed upload keeps the captured photo for retry', async () => {
  const h = harness(
    async () => ({ getTracks: () => [{ stop() {} }] }),
    async () => false,
  );
  h.render();
  button(h.tree, 'Take a photo').props.onClick();
  await flush();
  h.render();
  find(h.tree, (n) => n.type === 'video').props.onLoadedData();
  h.render();
  button(h.tree, 'Capture photo').props.onClick();
  await flush();
  h.render();
  button(h.tree, 'Upload this photo').props.onClick();
  await flush();
  h.render();
  assert(h.dialog.open);
  find(h.tree, (n) => n.type === 'img');
  assert.match(
    text(find(h.tree, (n) => n.props?.role === 'alert')),
    /not uploaded/,
  );
  h.unmount();
});

test('arrival capture stages a photo with Use this photo rather than an immediate upload', async () => {
  let selected = 0;
  const h = harness(
    async () => ({ getTracks: () => [{ stop() {} }] }),
    async (file) => {
      assert.equal(file.type, 'image/jpeg');
      selected++;
      return true;
    },
    true,
  );
  h.render();
  await button(h.tree, 'Take a photo').props.onClick();
  await flush();
  h.render();
  find(h.tree, (node) => node.type === 'video').props.onLoadedData();
  h.render();
  await button(h.tree, 'Capture photo').props.onClick();
  await flush();
  h.render();
  assert.equal(selected, 0);
  await button(h.tree, 'Use this photo').props.onClick();
  await flush();
  h.render();
  assert.equal(selected, 1);
  assert.equal(h.dialog.open, false);
  h.unmount();
});
