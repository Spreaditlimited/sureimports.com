const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const exportsObject = {};
vm.runInNewContext(
  ts.transpileModule(
    fs.readFileSync('lib/shop/phone-image-framing.ts', 'utf8'),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText,
  { exports: exportsObject },
);
const { phoneImageBounds, measurePhoneImage, cachedPhoneImageBounds } =
  exportsObject;
function photo(
  width = 100,
  height = 100,
  background = [255, 255, 255, 255],
  foreground = [30, 30, 30, 255],
) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const inside =
        x >= width * 0.25 &&
        x < width * 0.75 &&
        y >= height * 0.15 &&
        y < height * 0.85;
      data.set(inside ? foreground : background, (y * width + x) * 4);
    }
  return data;
}
const plain = (value) => value && Array.from(value);
test('removes only plain white margins with safety space around the whole phone', () => {
  assert.deepEqual(
    plain(phoneImageBounds(photo(), 100, 100)),
    [22, 12, 56, 76, 100, 100],
  );
});
test('detects a white phone against transparency without removing its white body', () => {
  assert.deepEqual(
    plain(
      phoneImageBounds(
        photo(100, 100, [0, 0, 0, 0], [255, 255, 255, 255]),
        100,
        100,
      ),
    ),
    [22, 12, 56, 76, 100, 100],
  );
});
test('leaves coloured backgrounds, blank photos and invalid pixel data uncropped', () => {
  assert.equal(
    phoneImageBounds(photo(100, 100, [20, 30, 50, 255]), 100, 100),
    null,
  );
  assert.equal(
    phoneImageBounds(
      photo(100, 100, undefined, [255, 255, 255, 255]),
      100,
      100,
    ),
    null,
  );
  assert.equal(phoneImageBounds(new Uint8ClampedArray(4), 100, 100), null);
  assert.equal(phoneImageBounds(photo(), 0, 100), null);
});
test('preserves foreground touching an image edge and never invents missing margins', () => {
  const data = photo();
  for (let y = 30; y < 70; y++)
    for (let x = 0; x < 25; x++) data.set([30, 30, 30, 255], (y * 100 + x) * 4);
  const bounds = phoneImageBounds(data, 100, 100);
  assert.equal(bounds[0], 0);
  assert.equal(bounds[0] + bounds[2], 78);
});
test('maps sampled bounds back to the decoded source proportions', () => {
  assert.deepEqual(
    plain(phoneImageBounds(photo(), 100, 100, 1000, 2000)),
    [220, 240, 560, 1520, 1000, 2000],
  );
});
test('samples at most 512 pixels per dimension and reuses the result across cards', () => {
  let reads = 0,
    draws = 0;
  const canvas = {
    width: 0,
    height: 0,
    getContext() {
      return {
        drawImage() {
          draws++;
        },
        getImageData() {
          reads++;
          return { data: photo(canvas.width, canvas.height) };
        },
      };
    },
  };
  const image = {
    naturalWidth: 4000,
    naturalHeight: 2000,
    ownerDocument: { createElement: () => canvas },
  };
  const first = measurePhoneImage(image, 'cache-fixture.jpg');
  assert.ok(first);
  assert.equal(canvas.width, 512);
  assert.equal(canvas.height, 256);
  assert.equal(measurePhoneImage(image, 'cache-fixture.jpg'), first);
  assert.equal(cachedPhoneImageBounds('cache-fixture.jpg'), first);
  assert.equal(draws, 1);
  assert.equal(reads, 1);
});
test('canvas restrictions fail safely and cache the unchanged presentation', () => {
  let attempts = 0;
  const image = {
    naturalWidth: 800,
    naturalHeight: 533,
    ownerDocument: {
      createElement() {
        attempts++;
        throw new Error('SecurityError');
      },
    },
  };
  assert.equal(measurePhoneImage(image, 'restricted-fixture.jpg'), null);
  assert.equal(measurePhoneImage(image, 'restricted-fixture.jpg'), null);
  assert.equal(attempts, 1);
});
