// Plays the scripted session of provas/desenho on two copies of the replay backend: one as it is, and one that forgets every cache
// before each draw. Both have to send the GPU the same thing for every draw. No GPU or browser is needed. Run build-wgsl.mjs first.
//   node experiments/webgpu/check-caches.mjs [--out=folder]
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { FakeDevice, fakeCanvas } from './test/fake-gpu.mjs';
import { banca, roteiro } from '../../provas/desenho/banca.mjs';
import { LISTS, readLists } from './replay/lists.mjs';
import { PROFILES } from './shaders/capture.mjs';

const { Backend, CALLS } = await import('./replay/backend.mjs'), HERE = import.meta.dirname, { values: o } = parseArgs({ options: { out: { type: 'string', default: path.join(HERE, 'out') } } });
const manifest = JSON.parse(fs.readFileSync(path.join(o.out, 'shaders.json'), 'utf8'));
class Forgetful extends Backend {
  ready(index) {
    const p = this.program; this.vao.uses.clear(); this.state.number = 0; if (p) { p.textureUse = null; p.textureState = 0; p.lastPipeline = null; }
    for (const t of this.objects) if (t?.keys) t.keys = null; this.bound = { slots: [] }; return super.ready(index);
  }
}
const sides = [Backend, Forgetful].map(Kind => new Kind(fakeCanvas(), new FakeDevice(), {}, manifest, PROFILES.desktop.defines)), failures = new Set(); let draws = 0, frames = 0, different = 0, exports;

const real = WebAssembly.instantiate;
WebAssembly.instantiate = async (module, { env }) => {
  const wrapped = Object.fromEntries(Object.entries(env).map(([name, f]) => [name, !name.startsWith('gl_') ? f : (...args) => { const result = f(...args), list = readLists(args, LISTS[name], exports.memory.buffer); for (const b of sides) try { CALLS[name](b, result, ...list); } catch (x) { failures.add(`${name}: ${x.message}`); } return result; }]));
  const instance = await real(module, { env: wrapped }); exports = instance.exports; return instance;
};
const game = await banca(PROFILES.desktop.bench), frame = game.quadro;
game.quadro = (...args) => {
  frame(...args); frames++; for (const b of sides) b.present(); const [a, b] = sides.map(s => s.device.log.splice(0)); draws += a.filter(l => /^(plain|indexed)/.test(l)).length;
  for (const l of a) if (l.includes(' DEAD ')) failures.add(`a draw uses a destroyed resource: ${l.slice(-20)}`);
  const at = a.findIndex((l, i) => l !== b[i]); if (at >= 0 || a.length !== b.length) { if (!different++) console.error(`frame ${frames}, line ${at}\n  cached: ${a[at]}\n  fresh:  ${b[at]}`); }
};
roteiro(game, { dobra: false });
for (const f of failures) console.error('FAILED', f);
console.log(`${draws} draws in ${frames} frames, ${different} frames differ, ${sides[0].missing.length} unknown programs`); process.exit(different || failures.size || sides[0].missing.length || draws < 10000 ? 1 : 0);
