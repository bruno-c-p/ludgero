import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import './fake-gpu.mjs';
import { patchForPlay } from '../replay/bridge.mjs';
import { pageTools } from '../shaders/tools.mjs';

const { whyNot } = await import('../play/start.mjs'), pc = { touch: false, userAgent: 'Macintosh Chrome/161', refused: '' }, ask = (q, d = {}) => whyNot(new URLSearchParams(q), { ...pc, ...d });
test('phones and weak devices never try WebGPU, even when asked', () => {
  for (const [q, d] of [['', { touch: true }], ['leve'], ['toque'], ['fraco'], ['', { userAgent: 'Android 15 Mobile' }], ['render=webgpu', { touch: true }]]) assert.match(ask(q, d), /weak devices/);
});
test('a computer tries once, and again only when asked', () => { assert.equal(ask(''), ''); assert.equal(ask('', { refused: 'device lost' }), 'device lost'); assert.equal(ask('render=webgpu', { refused: 'device lost' }), ''); assert.match(ask('render=webgl'), /WebGL 2/); });
test('the match can still hook into the ponte.js of this commit', () => { const t = patchForPlay(fs.readFileSync(new URL('../../../game/blood/ponte.js', import.meta.url), 'utf8'), { defines: [] }); assert.match(t, /webgpu\?\.gl \|\| remote\?\.gl \|\| tela\.getContext\('webgl2'/); });
test('the page still has the shaders that squeeze textures', () => assert.deepEqual(Object.keys(pageTools()), ['bc7', 'bc5', 'rgb9e5']));
