import { test } from 'node:test'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto'; import vm from 'node:vm';
import { abreJogo, le } from './base.mjs';

// The real helper file, in a context that stands in for the worker.
function helper() {
  const sent = [], scope = vm.createContext({ postMessage: (m, moved) => sent.push([m, moved]), Blob, Response, DecompressionStream, DataView, Uint8Array, TextDecoder, createImageBitmap: async () => { throw new Error('no photo here'); } });
  vm.runInContext(le('game/blood/ajudantes.js').toString(), scope); assert.deepEqual([...sent.pop()[0]], [0]);
  return async (kind, blob) => { await scope.onmessage({ data: [7, kind, blob] }); const [[k, r], moved] = sent.pop(); assert.equal(k, 7); return { r, moved }; };
}
const bytes = async r => Buffer.from(r instanceof Blob ? await r.arrayBuffer() : r), CLOSED = /^(piso|detalhe)\//;

// Where each upload keeps its pointer, and how many bytes an element has. Pointers are left out of the hash.
const UPLOADS = { gl_dados: [1, 4], gl_dados_f: [1, 4], gl_dados_em: [2, 4], gl_sobe_tex: [6, 1], gl_sobe_tex_pares: [6, 2], gl_sobe_tex_u: [6, 2], gl_sobe_tex_f: [6, 4], gl_sobe_camada: [6, 1], gl_sobe_nivel: [8, 1] };

/** Opens the real game, plays a little across the city, and hashes every byte it sends to the GPU, in order. */
function play(options) {
  const hash = createHash('sha256'), Real = WebAssembly.Instance; let calls = 0, memory;
  WebAssembly.Instance = function (m, { env }) {
    const watch = ([name, f]) => { const at = UPLOADS[name]; return [name, !at ? f : (...a) => { const [i, size] = at, [p, n] = a.splice(i, 2); calls++; hash.update(`${name} ${a}`); hash.update(new Uint8Array(memory.buffer, p >>> 0, (n >>> 0) * size)); return 0; }]; };
    const i = new Real(m, { env: Object.fromEntries(Object.entries(env).map(watch)) }); memory = i.exports.memory; return i;
  };
  try { const g = abreJogo(options); g.vai(600, 400); for (let i = 0; i < 60; i++) g.passo(1 / 30); return { calls, hash: hash.digest('hex') }; } finally { WebAssembly.Instance = Real; }
}

for (const celular of [1, 0]) test(`the city is the same with files unpacked by the helper, ${celular ? 'phone' : 'computer'}`, async () => {
  const files = new Map(), before = play({ celular, troca: (u, d) => { if (!CLOSED.test(u)) files.set(u, d); return d; } }), ask = helper(); let unpacked = 0;
  for (const [u, d] of files) { const r = await bytes((await ask('dado', new Blob([d]))).r); if (!r.equals(d)) unpacked++; files.set(u, r); }
  assert.ok(unpacked > 50, `the helper only unpacked ${unpacked} files: the case proves nothing`);
  const after = play({ celular, troca: (u, d) => files.get(u) ?? d });
  assert.ok(before.calls > 500, `only ${before.calls} uploads`); assert.deepEqual(after, before);
});

test('an unpacked file is moved out of the helper, not copied', async () => {
  const { r, moved } = await helper()('dado', new Blob([le('game/blood/guias.bin')]));
  assert.equal(Object.prototype.toString.call(r), '[object ArrayBuffer]'); assert.equal(moved.length, 1); assert.equal(moved[0], r);
});

test('what the helper cannot unpack comes back as it was, and a broken photo comes back as nothing', async () => {
  const ask = helper(), cut = le('game/blood/guias.bin').subarray(0, 5000), several = le('game/blood/piso/0.bin');
  for (const d of [cut, several]) assert.ok((await bytes((await ask('dado', new Blob([d]))).r)).equals(d));
  assert.equal((await ask('foto', new Blob(['x']))).r, null);
});
