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

test('the game waits for a slow GPU however long, and one that never answers counts as lost', async () => {
  globalThis.WebGL2RenderingContext ??= class { static { Object.defineProperty(this.prototype, 'SIGNALED', { value: 0x9119, enumerable: true }); Object.defineProperty(this.prototype, 'UNSIGNALED', { value: 0x9118, enumerable: true }); } };
  const { pageGl } = await import('../play/gl.mjs'), answers = [], stops = [], b = { flush() {}, queue: { onSubmittedWorkDone: () => new Promise(r => answers.push(r)) } }, gl = pageGl(b, 'test', why => { stops.push(why); b.stopped = why; }), clock = performance.now; let now = 0; performance.now = () => now; const ask = (s, seconds) => { for (let i = 0; i < seconds; i++) { now += 1000; gl.getSyncParameter(s); } return gl.getSyncParameter(s); };
  try {
    const [first, second] = [gl.fenceSync(), gl.fenceSync()]; assert.equal(b.mostAhead, 2); assert.equal(ask(first, 30), gl.UNSIGNALED); now += 3600000; assert.equal(gl.getSyncParameter(first), gl.UNSIGNALED, 'an hour asleep'); assert.deepEqual(stops, []);
    answers[0](); await null; await null; assert.equal(gl.getSyncParameter(first), gl.SIGNALED); assert.equal(b.ahead, 1); assert.deepEqual(stops, []); ask(second, 61); assert.equal(stops.length, 1); assert.match(stops[0], /did not answer in 60 s/);
  } finally { performance.now = clock; }
});
test('Leve on a computer stays on WebGL 2, even when WebGPU is asked for', () => { assert.match(ask('', { light: true }), /Leve/); assert.match(ask('render=webgpu', { light: true }), /Leve/); assert.equal(ask('', { light: false }), ''); });
test('ponte.js gives up waiting on WebGL only', () => {
  const t = patchForPlay(fs.readFileSync(new URL('../../../game/blood/ponte.js', import.meta.url), 'utf8'), { defines: [] }), body = /function cheia\(\) \{.*\}/.exec(t)[0];
  const run = (webgpu, SIMULATED, waiting = 3) => { const SIGNALED = 1, cercas = Array(waiting).fill(0), gl = { getSyncParameter: () => 0, SIGNALED, deleteSync() {} }; return Function('webgpu', 'cercas', 'gl', 'window', 'pesa', `let esperou = 0, esperas = 0; const semFila = false, LEVA = 1; ${body}; let drawn = 0; for (let i = 0; i < 1000; i++) if (!cheia()) { drawn++; cercas.push(0, 0, 0); } return drawn;`)(webgpu, cercas, gl, { READY: true, SIMULATED }, () => 0); };
  assert.equal(run({}), 0, 'WebGPU never draws ahead'); assert.ok(run(null) > 5, 'WebGL keeps its escape');
  assert.equal(run(null, false, 2) > 5, true); for (const side of [{}, null]) { assert.equal(run(side, true, 1), 0, 'one frame at a time on a simulated GPU'); assert.equal(run(side, true, 0), 1); }
});

test('on WebGPU the page never waits for a program, with buildEarly or with the queue of #436', async () => {
  const { pageGl } = await import('../play/gl.mjs'), gl = pageGl({}, 'test', () => {}), parallel = gl.getExtension('KHR_parallel_shader_compile'); assert.equal(gl.getProgramParameter({}, parallel.COMPLETION_STATUS_KHR), true);
  const page = fs.readFileSync(new URL('../../../game/blood/ponte.js', import.meta.url), 'utf8'), early = 'ajudantes.forEach(lend); await buildEarly(program);'; assert.doesNotMatch(patchForPlay(page, { defines: [] }), /; await buildEarly\(program\)/);
  if (page.includes(early)) { assert.throws(() => patchForPlay(page.replace(early, 'ajudantes.forEach(lend); await buildEarly(other);'), { defines: [] }), /ponte\.js changed/); patchForPlay(page.replaceAll('buildEarly', 'gone'), { defines: [] }); }
});
