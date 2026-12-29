import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { patchBridge } from '../replay/bridge.mjs';

const read = f => fs.readFileSync(new URL(`../../../${f}`, import.meta.url), 'utf8');
test('the replay can still hook into the ponte.js of this commit', () => assert.match(patchBridge(read('game/blood/ponte.js'), { defines: [] }), /MIRROR\.wrap\(env/));
test('the backend answers every function of the graphics service', () => {
  const backend = read('experiments/webgpu/replay/backend.mjs'), names = [...read('blood/placa/gl.blood').matchAll(/= "(gl_\w+)"/g)].map(m => m[1]);
  assert.ok(names.length > 60); assert.deepEqual(names.filter(n => !new RegExp(`\\b${n}\\b`).test(backend)), []);
});
