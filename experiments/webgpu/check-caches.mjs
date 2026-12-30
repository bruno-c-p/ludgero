// Plays the scripted session of provas/desenho on two copies of the replay backend: one as it is, and one that forgets every cache
// before each draw. Both have to send the GPU the same thing for every draw. No GPU or browser is needed. Run build-wgsl.mjs first.
//   node experiments/webgpu/check-caches.mjs [--out=folder]
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { playHeadless } from './test/headless.mjs';

const { Backend } = await import('./replay/backend.mjs'), { values: o } = parseArgs({ options: { out: { type: 'string', default: path.join(import.meta.dirname, 'out') } } });
class Forgetful extends Backend {
  ready(index) {
    const p = this.program; this.vao.uses.clear(); this.state.number = 0; if (p) { p.textureUse = null; p.textureState = 0; p.lastPipeline = null; }
    for (const t of this.objects) if (t?.keys) t.keys = null; this.bound = { slots: [] }; return super.ready(index);
  }
}
let draws = 0, frames = 0, different = 0; const dead = new Set();
const { sides, failures } = await playHeadless([Backend, Forgetful], JSON.parse(fs.readFileSync(path.join(o.out, 'shaders.json'), 'utf8')), {
  frame(sides) {
    frames++; const [a, b] = sides.map(s => s.device.log.splice(0)); draws += a.filter(l => /^(plain|indexed)/.test(l)).length; for (const l of a) if (l.includes(' DEAD ')) dead.add(l.slice(-20));
    const at = a.findIndex((l, i) => l !== b[i]); if (at >= 0 || a.length !== b.length) { if (!different++) console.error(`frame ${frames}, line ${at}\n  cached: ${a[at]}\n  fresh:  ${b[at]}`); }
  },
});
for (const f of failures) console.error('FAILED', f); for (const d of dead) console.error('FAILED a draw uses a destroyed resource:', d);
console.log(`${draws} draws in ${frames} frames, ${different} frames differ, ${sides[0].missing.length} unknown programs`); process.exit(different || failures.size || dead.size || sides[0].missing.length || draws < 10000 ? 1 : 0);
