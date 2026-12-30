import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { openDevice } from '../culling/culler.mjs';
import { BLOCK, compareSeen, expand, missing, outside, padRanges, visible } from '../culling/lists.mjs';

const read = f => fs.readFileSync(new URL(`../../../${f}`, import.meta.url), 'utf8');
// two leaves in the first group, none in the second, one in each of the others. A range is [leaf, band, first index, count]
const scene = { groups: [3, 0, 1, 1], ranges: Uint32Array.from([0, 0, 0, 3, 1, 0, 3, 3, 0, 2, 6, 6, 1, 1, 12, 3, 2, 0, 15, 3]) }, index = Uint32Array.from({ length: 18 }, (_, i) => 100 + i);

test('a leaf draws the bands below its number, in the order of the ranges', () => {
  assert.deepEqual(visible(scene, [3, 1, 0]), { ranges: [0, 3, 3, 3, 6, 6], solid: 3, counts: [12, 0, 0, 0] });
  assert.deepEqual(visible(scene, [1, 2, 1]), { ranges: [0, 3, 3, 3, 12, 3, 15, 3], solid: 3, counts: [6, 0, 3, 3] });
  assert.deepEqual([...expand(index, [12, 3, 0, 3])], [112, 113, 114, 100, 101, 102]);
});
test('each group starts a block, and what fills the block draws nothing', () => {
  const { ranges, first, blocks } = padRanges(scene); assert.deepEqual([first, blocks], [[0, 1, 1, 2], 3]); assert.equal(ranges.length, 3 * BLOCK * 4);
  assert.deepEqual([...ranges.subarray(BLOCK * 4, BLOCK * 4 + 8)], [1, 1, 12, 3, 0, 0, 0, 0]); assert.equal(ranges.filter((_, i) => i % 4 === 3).reduce((a, b) => a + b), 18);
});
test('what is lost is told apart from what is extra', () => { assert.deepEqual(compareSeen([0, 3, 5], [1, 2, 5]), { lost: 1, extra: 1 }); assert.equal(missing(18, [0, 6], [0, 3, 5, 9]), 2); });
test('a leaf that reaches out of its block is counted, except where the block always draws', () => {
  const bits = l => new Uint32Array(Float32Array.from(l).buffer), block = (box, flags) => [...bits([...box, 0, 3000]), 4, flags], leaf = (box, at) => [...bits(box), at, 0], small = [0, 0, 0, 9, 5, 9], tall = [0, 0, 0, 9, 6, 9];
  const count = (flags, ...boxes) => outside({ blocks: Uint32Array.from(block(small, flags)), leaves: Uint32Array.from(boxes.flatMap(b => leaf(b, 0))) });
  assert.deepEqual([count(1, small), count(1, small, tall), count(1, [-1, 0, 0, 9, 5, 9]), count(2, tall)], [0, 1, 1, 0]);
});
test('without WebGPU there is a reason and no device', async () => {
  for (const [gpu, reason] of [[null, /no WebGPU/], [{ requestAdapter: async () => null }, /no adapter/], [{ requestAdapter: async () => { throw new Error('broken driver'); } }, /broken driver/], [{ requestAdapter: async () => ({ limits: { maxBufferSize: 10 }, features: new Set() }) }, /maxBufferSize is 10/]]) { const r = await openDevice(gpu, { maxBufferSize: 100 }); assert.equal(r.device, undefined); assert.match(r.reason, reason); }
});
test('the numbers that cull.wgsl copies from the engine are still the engine\'s', () => {
  const wgsl = read('experiments/webgpu/culling/cull.wgsl'), hidden = read('blood/jogo/oculto.blood'), frame = read('blood/jogo/quadro.blood'), one = (text, r) => { const m = r.exec(text); assert.ok(m, `not found: ${r}`); return m.slice(1).map(Number); };
  assert.deepEqual(one(wgsl, /GRID = vec2u\((\d+)u, (\d+)u\)/), [...one(hidden, /const GW: u64 = (\d+)/), ...one(hidden, /const GH: u64 = (\d+)/)]); assert.deepEqual(one(wgsl, /TILE = (\d+)u/), one(hidden, /const BLOCO: u64 = (\d+)/));
  assert.deepEqual(one(wgsl, /far < (\d+)\.\), 2u, far < (\d+)\.\), 3u, far < (\d+)\.\), 4u, far < (\d+)\./), one(frame, /fn faixa_de\(d: f32\) -> u64 \{ if d < (\d+)\.0 \{ 4 \} else if d < (\d+)\.0 \{ 3 \} else if d < (\d+)\.0 \{ 2 \} else if d < (\d+)\.0/).reverse());
  const [eye] = one(hidden, /const RENTE_OLHO: f32 = ([\d.]+)/), [nearest] = one(wgsl, /NEAREST = ([\d.]+);/), [cells] = one(wgsl, /CELLS = ([\d.]+);/); assert.ok(nearest > eye && nearest < eye + .001); assert.match(hidden, /limita\(x0 - 0\.3, /); assert.ok(cells > .3 && cells < .32);
});
test('every file of the engine export goes at the end of a file that exists', () => { for (const f of fs.readdirSync(new URL('../culling/engine/', import.meta.url))) assert.ok(fs.existsSync(new URL(`../../../blood/jogo/${f}`, import.meta.url)), f); });
