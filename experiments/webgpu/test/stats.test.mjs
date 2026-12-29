import assert from 'node:assert/strict';
import test from 'node:test';
import { middle, signTest, verdict } from '../stats.mjs';

const launch = (webgl, webgpu) => ({ times: Object.fromEntries([['webgl', webgl], ['webgpu', webgpu]].map(([k, l]) => [k, l.map(v => ({ batch: v, one: v, cpu: v, cpuBatch: v, process: v }))])) });
test('the middle of an even list is between the two central values', () => assert.equal(middle([4, 1, 3, 2]), 2.5));
test('sign test against known values', () => { assert.equal(signTest([1.1, 1.1, 1.1, 1.1, 1.1, 1.1]), 2 / 64); assert.equal(signTest([1.1, 1.1, 1.1, 1.1, 1.1, .9]), 14 / 64); assert.equal(signTest([1.1, .9]), 1); });
test('many rounds of one launch are still one observation', () => assert.equal(verdict([launch(Array(50).fill(1), Array(50).fill(2))]).batch.p, 1));
test('six launches that agree give an answer, five do not', () => {
  assert.match(verdict(Array(6).fill(launch([10], [9]))).batch.answer, /WebGPU lower/); assert.match(verdict(Array(5).fill(launch([10], [9]))).batch.answer, /no clear/);
});
