import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import './fake-gpu.mjs';

const { describe, plausible } = await import('../play/look.mjs'), W = 160, H = 90;
const paint = f => { const v = new Float32Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) v.set([...f(x, y), 1], (y * W + x) * 4); return { w: W, h: H, v }; }, ok = f => plausible(describe(paint(f)));
let seed = 7; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
test('what a broken backend shows is not a picture of the city', () => {
  assert.equal(ok(() => [0, 0, 0]), false, 'black'); assert.equal(ok(() => [1, 1, 1]), false, 'white'); assert.equal(ok(() => [.2, .4, .6]), false, 'one color');
  assert.equal(ok((x, y) => [.3 + y / H * .4, .4 + y / H * .3, .8]), false, 'only the sky'); assert.equal(ok((x, y) => y < 20 && x < 40 ? [random(), random(), random()] : [0, 0, 0]), false, 'the little map on black');
});
test('a picture with sky, walls and texture is', () => assert.equal(ok((x, y) => y > 60 ? [.4 + y / 400, .6, .9] : [.2 + random() * .5, .2 + random() * .4 + x / 800, .15 + random() * .4]), true));
