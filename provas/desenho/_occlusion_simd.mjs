// Compares the occlusion buffer of a base commit with this tree, in real scenes: same bits, same draws, and the time of each.
//   node provas/desenho/_occlusion_simd.mjs [base commit, default origin/main]
// Batches are short and the versions take turns, so a busy machine disturbs all of them alike; the ratio is taken round by round.
// It builds copies with three extra exports; the shipped jogo.wasm is not touched. `scalar` is this tree built without SIMD128.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync, spawn } from 'node:child_process';
import { RAIZ } from './raiz.mjs';

const BASE = process.argv[2] || 'origin/main', ROUNDS = 60, BATCH = 20, FRAMES = 45, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'occlusion-simd-'));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
const EXPORTS = `
@export("jogo_bench_raster")
pub fn bench_raster(h: u64, n: u32) {
    std.hot.with_box_mut<Jogo, ()>(h) { j =>
        let (pl, cam, r, u, f) = (j.planos, j.oculto.cam, j.oculto.r, j.oculto.u, j.oculto.f)
        for _ in 0..n { j.esconde(pl, cam, r, u, f) }
    }
}

@export("jogo_bench_query")
pub fn bench_query(h: u64, n: u32) -> u32 {
    std.hot.with_box_mut<Jogo, u32>(h) { j =>
        let seen: u32 = 0
        for _ in 0..n {
            for q in j.cid.quadras { if j.oculto.ve(q.caixa) { seen += 1 } }
            for v in j.carros { if j.oculto.ve_bola(v.x, v.y, v.z, 2.5) { seen += 1 } }
        }
        seen
    }
}

@export("jogo_bench_hash")
pub fn bench_hash(h: u64) -> u32 {
    std.hot.with_box_mut<Jogo, u32>(h) { j =>
        let s: u32 = 2166136261
        for v in j.oculto.g { s = (s ^ v.to_bits()).wrapping_mul(16777619) }
        for v in j.oculto.blocos { s = (s ^ v.to_bits()).wrapping_mul(16777619) }
        s
    }
}
`;
const brew = '/opt/homebrew/opt', env = { ...process.env, PATH: `${os.homedir()}/.blood/toolchains/v0.0.28:${process.env.PATH}` };
if (!env.BLOOD_CC && fs.existsSync(brew)) Object.assign(env, { BLOOD_CC: `${brew}/llvm@20/bin/clang`, BLOOD_WASM_LD: `${brew}/lld@20/bin/wasm-ld` });
async function build(name, rev, cpu) {
  const dir = path.join(tmp, name), out = path.join(dir, 'game.wasm'); fs.mkdirSync(dir);
  if (rev) execFileSync('tar', ['-x', '-C', dir], { input: execFileSync('git', ['archive', rev, 'blood'], { cwd: RAIZ, maxBuffer: 1 << 28 }) }); else fs.cpSync(path.join(RAIZ, 'blood'), path.join(dir, 'blood'), { recursive: true });
  fs.appendFileSync(path.join(dir, 'blood/jogo/oculto.blood'), EXPORTS);
  const p = spawn('blood', ['build', 'jogo', '--cdylib', '--target', 'wasm32-unknown-unknown', '--opt', '3', '--db', path.join(dir, 'db'), '-o', out], { cwd: path.join(dir, 'blood'), env: cpu ? { ...env, BLOOD_CPU: cpu } : env, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = ''; p.stdout.on('data', d => log += d); p.stderr.on('data', d => log += d);
  if (await new Promise(r => p.on('close', r))) throw new Error(`${name} did not build:\n${log.slice(-2000)}`);
  return out;
}
const NAMES = ['base', 'simd', 'scalar'], files = await Promise.all([build('base', BASE), build('simd'), build('scalar', null, '-mno-simd128')]);

const { abreJogo } = await import('../../tests/propriedades/base.mjs'), Module = WebAssembly.Module;
const open = (file, options) => { // base.mjs keeps one compiled module; each game here needs its own
  const own = new Module(fs.readFileSync(file)), Instance = WebAssembly.Instance;
  WebAssembly.Instance = function (_, imports) { return new Instance(own, imports); };
  try { const g = abreJogo(options); g.e.jogo_estado(g.j, 1); return g; } finally { WebAssembly.Instance = Instance; }
};
const SCENES = [['square, day', 41, -28, 1.4, 15], ['avenue, night', 60, -85, 2, 22], ['neighborhood', -123.1, -429.7, .88, 15], ['highway', 560, -314, 1.64, 15]];
const ratio = (a, b) => median(a.map((v, i) => v / b[i])).toFixed(2);
const median = l => l.toSorted((a, b) => a - b)[l.length >> 1], us = l => `${median(l).toFixed(1).padStart(7)} (${Math.min(...l).toFixed(1)}-${Math.max(...l).toFixed(1)})`;
const ratios = []; let bad = 0, checked = 0; const totals = { raster: [0, 0, 0], query: [0, 0, 0], frame: [0, 0, 0] };
for (const [device, options] of [['computer', { celular: 0, peso: 1 }], ['phone', { celular: 1, peso: 2 }]]) {
  const games = files.map(f => open(f, options));
  for (const [scene, x, z, yaw, hour] of SCENES) {
    for (const g of games) g.vai(x, z, yaw, hour);
    const same = (what, f) => { const v = games.map(f); checked++; if (v.some(a => a !== v[0])) { bad++; if (bad < 9) console.log(`DIFFERENT ${device}, ${scene}: ${what} ${v.join(' / ')}`); } return v[0]; };
    const hashes = new Set(), frame = games.map(() => []), raster = games.map(() => []), query = games.map(() => []), time = (l, n, f) => { const t = performance.now(); f(); l.push((performance.now() - t) * 1000 / n); };
    for (let i = 0; i < FRAMES; i++) {
      const order = [0, 1, 2].map(k => (k + i) % 3);
      for (const k of order) { games[k].e.jogo_perdoa(games[k].j); time(frame[k], 1, () => games[k].passo()); }
      hashes.add(same('buffer', g => g.e.jogo_bench_hash(g.j))); same('draws, triangles, camera and player', g => [1, 2, 3, 4, 70, 71, 72].map(g.n).join()); same('seen', g => g.e.jogo_bench_query(g.j, 1));
    }
    const live = same('buffer', g => g.e.jogo_bench_hash(g.j)); for (const g of games) { g.e.jogo_bench_raster(g.j, 200); g.e.jogo_bench_query(g.j, 200); }
    for (let i = 0; i < ROUNDS; i++) for (const k of [0, 1, 2].map(k => (k + i) % 3)) { const { e, j } = games[k]; time(raster[k], BATCH, () => e.jogo_bench_raster(j, BATCH)); time(query[k], BATCH, () => e.jogo_bench_query(j, BATCH)); }
    if (same('buffer after the runs', g => g.e.jogo_bench_hash(g.j)) !== live) { bad++; console.log(`DIFFERENT ${device}, ${scene}: rerunning the raster changed the frame's own buffer`); }
    ratios.push(+ratio(raster[0], raster[1])); console.log(`\n${device}, ${scene}, raster ${ratio(raster[0], raster[1])}x, query ${ratio(query[0], query[1])}x (${hashes.size} distinct buffers), microseconds, median (range)`);
    for (const k of [0, 1, 2]) { console.log(`  ${NAMES[k].padEnd(7)} raster ${us(raster[k])}   query ${us(query[k])}   frame ${median(frame[k]).toFixed(0)}`); totals.raster[k] += median(raster[k]); totals.query[k] += median(query[k]); totals.frame[k] += median(frame[k]); }
  }
}
console.log(`\nRaster, base over simd, by scene: ${ratios.join(' ')}`);
console.log(`Sum of the medians: ${Object.entries(totals).map(([n, [a, b, c]]) => `${n} ${a.toFixed(0)} -> ${b.toFixed(0)} us (${(a / b).toFixed(2)}x), scalar build ${c.toFixed(0)}`).join('; ')}`);
console.log(`${bad ? 'REFUTED' : 'TESTED'} occlusion buffer, draws and answers identical in ${checked} comparisons`); process.exitCode = bad ? 1 : 0;
