import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import './fake-gpu.mjs';

const { compareShown, describe, look, plausible } = await import('../play/look.mjs'), W = 160, H = 90;
const paint = f => { const v = new Float32Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) v.set([...f(x, y), 1], (y * W + x) * 4); return { w: W, h: H, v }; }, ok = f => plausible(describe(paint(f)));
let seed = 7; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
test('what a broken backend shows is not a picture of the city', () => {
  assert.equal(ok(() => [0, 0, 0]), false, 'black'); assert.equal(ok(() => [1, 1, 1]), false, 'white'); assert.equal(ok(() => [.2, .4, .6]), false, 'one color');
  assert.equal(ok((x, y) => [.3 + y / H * .4, .4 + y / H * .3, .8]), false, 'only the sky'); assert.equal(ok((x, y) => y < 20 && x < 40 ? [random(), random(), random()] : [0, 0, 0]), false, 'the little map on black');
});
test('a picture with sky, walls and texture is', () => assert.equal(ok((x, y) => y > 60 ? [.4 + y / 400, .6, .9] : [.2 + random() * .5, .2 + random() * .4 + x / 800, .15 + random() * .4]), true));

const flat = (w, h, f) => { const v = new Float32Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) v.set(f(x, y), (y * w + x) * 4); return { w, h, v }; };
test('the presented picture is compared turned over, and counted in texels', () => {
  const drawn = flat(4, 3, (x, y) => [x / 4, y / 3, .5, 1]), over = flat(4, 3, (x, y) => [x / 4, (2 - y) / 3, .5, 1]); assert.deepEqual(compareShown(drawn, over), { size: '4x3', off: 0 });
  assert.equal(compareShown(drawn, drawn).off, 8, 'not turned over: the middle row matches'); over.v.fill(.9, 0, 3); assert.equal(compareShown(drawn, over).off, 1, 'three components of one texel');
  const swapped = flat(4, 3, (x, y) => [.5, (2 - y) / 3, x / 4, 1]); assert.equal(compareShown(drawn, swapped).off, 9, 'red and blue swapped, except where they are equal'); assert.equal(compareShown(drawn, flat(2, 2, () => [0, 0, 0, 1])).off, 4);
});
test('both copies are of the same frame, even when the GPU answers many frames later', async () => {
  let frame = 0, shown = 0; const W = 2, H = 2, rest = async () => { for (const until = frame + 8; frame < until;) await new Promise(r => setTimeout(r, 1)); }, texture = { w: W, h: H, format: 'rgba8unorm', gpu: {} };
  const b = {
    flush() { shown = frame; }, submit() {}, applyClear() {}, endPass() {}, screenTexture: () => texture, device: { createBuffer: () => { const at = frame, bytes = new Uint8Array(256 * H).fill(at); return { mapAsync: rest, getMappedRange: () => bytes.buffer, destroy() {} }; } }, commands: () => ({ copyTextureToBuffer() {} }),
    canvas: { async read() { const at = shown; await rest(); return flat(W, H, () => [at / 255, at / 255, at / 255, 1]); } },
  };
  globalThis.window = { RENDER: { backend: b }, E: { jogo_passo() { frame++; } } }; globalThis.document = { createElement: () => ({ getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }), toDataURL: () => 'data:,' }) };
  const game = setInterval(() => { window.E.jogo_passo(); b.flush(); }, 1); // as ponte.js does: each frame is presented
  try { const r = await look(1000); assert.ok(frame > 5, 'the game went on'); assert.deepEqual(r.shown, { size: '2x2', off: 0 }); } finally { clearInterval(game); }
});
test('a game that stopped drawing is reported, not waited for', async () => { globalThis.window = { RENDER: {}, E: { jogo_passo() {} } }; await assert.rejects(look(30), /drew no frame/); });
