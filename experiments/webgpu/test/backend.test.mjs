import assert from 'node:assert/strict';
import test from 'node:test';
import { FakeDevice, fakeCanvas } from './fake-gpu.mjs';
import { programKey } from '../shaders/key.mjs';

const { Backend, CALLS } = await import('../replay/backend.mjs');
const T2 = 0x0DE1, ARRAY = 0x8892, RGBA8 = 0x8058, MIN = 0x2801, LINEAR = 0x2601, FLOAT = 0x1406;
const program = { vertex: 'v', fragment: 'f', interface: { attributes: [{ name: 'aP', location: 0, type: 'vec4' }], blocks: [], outputs: [{ location: 0, type: 'vec4' }], textures: [{ name: 'uCor', binding: 0, dimension: '2d', sample: 'float', sampled: true, fragment: true }] } };

/** A backend with one program, one texture and one vertex buffer bound. `draw` returns what the GPU was told. */
function scene() {
  const device = new FakeDevice(), b = new Backend(fakeCanvas(), device, {}, { programs: { [programKey('v', 'f')]: program }, modules: { v: 'v', f: 'f' } }, []), call = (name, result, ...args) => CALLS[name](b, result, ...args);
  call('gl_programa', 1, 'v', 'f'); call('gl_usa', 0, 1); call('gl_uniforme', 2, 1, 'uCor'); call('gl_u1i', 0, 2, 0);
  call('gl_textura', 3); call('gl_liga_tex', 0, 0, T2, 3); call('gl_guarda_2d', 0, T2, 1, RGBA8, 4, 4);
  call('gl_vao', 4); call('gl_liga_vao', 0, 4); call('gl_buffer', 5); call('gl_liga_buffer', 0, ARRAY, 5); call('gl_dados_f', 0, ARRAY, new Float32Array(16)); call('gl_atributo', 0, 0, 4, FLOAT, 0, 16, 0, 0);
  return { b, call, draw() { call('gl_pontos', 0, 4, 3); b.present(); return device.log.splice(0).filter(l => l.startsWith('plain 3x1 ')).at(0); } };
}
const changes = {
  'a new filter': s => s.call('gl_tex_param', 0, T2, MIN, LINEAR),
  'new storage in the same texture': s => s.call('gl_guarda_2d', 0, T2, 1, RGBA8, 8, 8),
  'another offset': s => s.call('gl_atributo', 0, 0, 4, FLOAT, 0, 16, 16, 0),
  'another format': s => s.call('gl_atributo', 0, 0, 2, FLOAT, 0, 16, 0, 0),
  'a buffer that grew': s => s.call('gl_dados_f', 0, ARRAY, new Float32Array(64)),
  'another buffer': s => { s.call('gl_buffer', 9); s.call('gl_liga_buffer', 0, ARRAY, 9); s.call('gl_dados_f', 0, ARRAY, new Float32Array(16)); s.call('gl_atributo', 0, 0, 4, FLOAT, 0, 16, 0, 0); },
  'blending': s => { s.call('gl_mistura', 0, 1, 1); s.call('gl_liga', 0, 0x0BE2); },
  'culling': s => s.call('gl_liga', 0, 0x0B44),
  'no texture': s => s.call('gl_liga_tex', 0, 0, T2, 0),
};
for (const [name, change] of Object.entries(changes)) test(`the next draw sees ${name}`, () => { const s = scene(), before = s.draw(); assert.ok(before); assert.equal(s.draw(), before); change(s); assert.notEqual(s.draw(), before); });

test('an upload of the wrong size is refused', () => { const s = scene(); assert.throws(() => s.call('gl_sobe_tex', 0, T2, 0, 0, 4, 4, 0x1908, new Uint8Array(16)), /16 bytes for 4x4/); });
test('floats become halves in a half-float texture', () => {
  const s = scene(); let sent; s.b.queue.writeTexture = (_, d) => { sent = d; }; s.call('gl_guarda_2d', 0, T2, 1, 0x881A, 1, 1); s.call('gl_sobe_tex_f', 0, T2, 0, 0, 1, 1, 0x1908, new Float32Array([1, 2, .5, 0]));
  assert.equal(sent.byteLength, 8); assert.deepEqual([...new Uint16Array(sent.buffer)], [0x3C00, 0x4000, 0x3800, 0]);
});
test('writing a buffer that this batch already used does not touch the earlier draw', () => {
  const s = scene(); s.call('gl_pontos', 0, 4, 3); const first = s.b.objects[5].gpu; s.call('gl_dados_f', 0, ARRAY, new Float32Array(16).fill(1)); assert.notEqual(s.b.objects[5].gpu, first); assert.equal(first.dead, undefined);
});
test('a pipeline from the recipe list is the one the draw uses, and nothing is built late', async () => {
  const s = scene(); s.b.recipes = []; s.call('gl_mistura', 0, 1, 1); s.call('gl_liga', 0, 0x0BE2); const drawn = s.draw(); assert.equal(s.b.recipes.length, 1);
  const t = scene(); assert.equal(await t.b.prepare(JSON.parse(JSON.stringify(s.b.recipes))), 1); t.call('gl_mistura', 0, 1, 1); t.call('gl_liga', 0, 0x0BE2);
  assert.equal(t.draw(), drawn); assert.equal(t.b.count.pipelines, 0);
});
test('behind the cover a mesh waits for its pipeline, and in the game it never does', () => {
  const s = scene(); s.b.recipes = []; s.draw(); const [recipe] = s.b.recipes, t = scene(); t.b.device.createRenderPipelineAsync = () => new Promise(() => {}); t.b.prepare([recipe]); t.b.hidden = true;
  t.draw(); assert.deepEqual([t.b.count.waited, t.b.count.draws, t.b.count.pipelines], [1, 0, 0]);
  t.b.hidden = false; t.draw(); assert.deepEqual([t.b.count.draws, t.b.count.pipelines], [1, 1]);
});
test('reserving a buffer sends nothing and never keeps what an old one held', () => {
  const s = scene(), old = s.b.objects[5].gpu; let sent = 0; const write = s.b.queue.writeBuffer; s.b.queue.writeBuffer = (...a) => { sent++; return write(...a); };
  s.call('gl_reserva', 0, ARRAY, 64); assert.equal(sent, 0); assert.notEqual(s.b.objects[5].gpu, old); assert.equal(s.b.objects[5].size, 64);
});
