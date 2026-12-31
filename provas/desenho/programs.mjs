import { banca, roteiro } from './banca.mjs';
import { program, isSampler, vectors, DEVICES } from './glsl.mjs';
import { extractTables } from '../../game/blood/tabelas.js';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { RAIZ } from './raiz.mjs';

const which = process.argv.slice(2).find(x => !x.startsWith('--')) || 'celular';
const mutation = (process.argv.find(x => x.startsWith('--muta=')) || '').slice(7);
const CONFIG = {
  computador: { banca: { celular: 0, qualidade: 2 }, devices: ['computador', 'computador_sem_recorte'] },
  celular: { banca: { celular: 1, qualidade: 1, peso: 2, aperta: true }, devices: ['celular', 'celular_fraco'] },
}[which];
const EXPECTED = { P0: 'PROVED', P1: 'PROVED', P2: 'PROVED', P3: 'PROVED', P4: 'PROVED', P6: 'PROVED', P7: 'PROVED' };
if (mutation && !(mutation in EXPECTED)) throw new Error('--muta unknown: ' + mutation);
if (mutation) EXPECTED[mutation] = 'REFUTED';
// Minimums of every WebGL 2 (table 6.33 of GLES 3.0): what an entry-level device guarantees
const MIN = { stageSamplers: 16, combinedSamplers: 32, vectorsV: 256, vectorsF: 224 };

const PAINTER = readFileSync(path.join(RAIZ, 'blood/jogo/pintor.blood'), 'utf8');
const PHOTOS = new Set([...JSON.parse(/const FOTOS: \[str; \d+\] = (\[[^\]]*\])/.exec(PAINTER)[1]), ...[.../\n\s*Prog \{ p, ([^\n]*)\}/.exec(PAINTER)[1].matchAll(/uniforme\(p, "(\w+)"\)/g)].map(m => m[1])]);
const sends = new Map();
let B = null;
const t0 = Date.now();
B = await banca({ ...CONFIG.banca, olho: (n, a, b) => {
  B = b;
  if (n === 'gl_uv4' || n === 'gl_um4') { const o = b.O[a[0]]; if (a[0] > 0 && o?.tipo === 'uniforme') { const k = `${o.p} ${o.nome}`, x = sends.get(k) || { n: 0, f: n, p: o.p, nome: o.nome, remainder: false }; x.n = Math.max(x.n, a[2]); x.remainder ||= a[2] % (n === 'gl_um4' ? 16 : 4) !== 0; sends.set(k, x); } }
} });
const frames = roteiro(B, { dobra: CONFIG.banca.celular === 1 });
const requested = new Map();
for (const o of B.O) if (o?.tipo === 'uniforme') { let s = requested.get(o.p); if (!s) requested.set(o.p, s = new Set()); s.add(o.nome); }
if (mutation) {
  const [n, src] = [...B.programas].find(([, x]) => x.v.includes('uniform vec4 uC[66];') && x.f.includes('uniform vec4 uC[66];'));
  const after = (t, x) => t.replace('\n', '\n' + x + '\n'), use = l => `vec4 z_(){return ${l};}`;
  const zs = Array.from({ length: 17 }, (_, i) => 'z' + i);
  const m = {
    P0: () => ({ ...src, v: '// before\n' + src.v }),
    P1: () => ({ ...src, f: src.f.replace('uniform vec4 uC[66];', 'uniform mediump vec4 uC[66];') }),
    P2: () => ({ ...src, f: src.f + `\nuniform sampler2D ${zs.join(',')};\n` + use(zs.map(z => `texture(${z},vec2(0.))`).join('+')) }),
    P3: () => ({ ...src, f: src.f + '\nuniform vec4 zV[300];\n' + use('zV[1]') }),
    P4: () => { B.O.push({ tipo: 'uniforme', p: n, nome: 'uNaoHa' }); requested.set(n, new Set([...(requested.get(n) || []), 'uNaoHa'])); return src; },
    P6: () => ({ ...src, f: src.f + '\n' + use('uC[70]') }),
    P7: () => { for (const x of sends.values()) if (x.p === n && x.nome === 'uC') x.n = 8; return src; },
  }[mutation];
  B.programas.set(n, m());
  void after;
}

const failures = Object.fromEntries(Object.keys(EXPECTED).map(k => [k, []]));
const note = (id, t) => { if (!failures[id].includes(t)) failures[id].push(t); };
let maxV = 0, maxF = 0, maxFT = 0, maxA = 0;

for (const [n, src] of B.programas) {
  for (const [e, s] of [['v', src.v], ['f', src.f]]) if (!s.startsWith('#version 300 es\n')) note('P0', `program ${n} ${e}: first line ${JSON.stringify(s.split('\n')[0])}`);
  const declared = new Set();
  for (const ap of CONFIG.devices) {
    const P = program(src, DEVICES[ap]);
    const where = `program ${n} (${ap})`;
    for (const u of P.uv) { const w = P.uf.find(x => x.nome === u.nome); if (w && (w.tipo !== u.tipo || w.prec !== u.prec || w.n !== u.n)) note('P1', `${where}: ${u.nome} is ${u.prec} ${u.tipo}[${u.n}] in the vertex shader and ${w.prec} ${w.tipo}[${w.n}] in the fragment shader`); }
    for (const [e, l] of [['vertex shader', P.uv], ['fragment shader', P.uf]]) for (const u of l) if (!u.prec) note('P1', `${where}: ${u.nome} (${u.tipo}) without precision in the ${e}`);
    const av = P.uv.filter(u => isSampler(u.tipo) && u.usado), af = P.uf.filter(u => isSampler(u.tipo) && u.usado), combined = new Set([...av, ...af].map(u => u.nome));
    maxA = Math.max(maxA, af.length, av.length);
    if (av.length > MIN.stageSamplers || af.length > MIN.stageSamplers || combined.size > MIN.combinedSamplers) note('P2', `${where}: ${av.length} samplers in the vertex shader, ${af.length} in the fragment shader, ${combined.size} combined`);
    const count = l => l.filter(u => u.usado).reduce((a, u) => a + vectors(u.tipo, u.n), 0), cv = count(P.uv), cf = count(P.uf);
    const PT = program({ v: src.v, f: extractTables(src.f)[0] }, DEVICES[ap]), cft = count(PT.uf);
    maxV = Math.max(maxV, cv); maxF = Math.max(maxF, cf); maxFT = Math.max(maxFT, cft);
    if (cv > MIN.vectorsV || cf > MIN.vectorsF || cft > MIN.vectorsF) note('P3', `${where}: ${cv} vectors in the vertex shader, ${cf} in the fragment shader, ${cft} with the Android tables`);
    const withoutDeclarations = t => t.replace(/\buniform\s+[^;{]+;/g, ' ');
    for (const [s, l] of [[withoutDeclarations(P.pv), P.uv], [withoutDeclarations(P.pf), P.uf]]) for (const u of l) if (u.n > 1) for (const m of s.matchAll(new RegExp(`\\b${u.nome}\\s*\\[\\s*(\\d+)\\s*\\]`, 'g'))) if (+m[1] >= u.n) note('P6', `${where}: ${u.nome}[${m[1]}], declared with ${u.n}`);
    for (const u of [...P.uv, ...P.uf]) declared.add(u.nome);
    for (const x of sends.values()) if (x.p === n) {
      const u = [...P.uv, ...P.uf].find(y => y.nome === x.nome); if (!u) continue;
      const per = x.f === 'gl_um4' ? 16 : 4, items = x.n / per;
      if (x.remainder) note('P7', `${where}: ${x.nome} received a number of floats that is not a multiple of ${per} (the GPU refuses)`);
      if (u.n === 1 && items > 1) note('P7', `${where}: ${x.nome} is not a list and received ${items} (the GPU refuses)`);
      else if (items > u.n) note('P7', `${where}: ${x.nome}[${u.n}] received ${items}; the excess is lost`);
      if (u.n === 1) continue;
      let largest = -1; for (const s of [withoutDeclarations(P.pv), withoutDeclarations(P.pf)]) for (const m of s.matchAll(new RegExp(`\\b${x.nome}\\s*\\[\\s*(\\d+)\\s*\\]`, 'g'))) largest = Math.max(largest, +m[1]);
      if (largest >= items) note('P7', `${where}: reads ${x.nome}[${largest}], but the game only sends ${items}`);
    }
  }
  for (const name of requested.get(n) || []) if (!declared.has(name) && !PHOTOS.has(name)) note('P4', `program ${n}: the game asks for ${name}, which the source does not declare`);
}
const used = new Set(); for (const o of B.O) if (o?.tipo === 'uniforme') used.add(o.p);

const CLAIMS = {
  P0: 'every program starts with #version 300 es, the line before the defines the page adds',
  P1: 'every uniform in both stages has the same type and precision, and every sampler has a precision',
  P2: `no stage uses more than ${MIN.stageSamplers} samplers, nor the program more than ${MIN.combinedSamplers}`,
  P3: `no stage goes past ${MIN.vectorsV} uniform vectors in the vertex shader or ${MIN.vectorsF} in the fragment shader, also with the Android tables`,
  P4: 'every name gl_uniforme asks for is declared in the program (except those in FOTOS and Prog, which pintor.blood asks for in all of them)',
  P6: 'every constant index into a uniform list fits the declared size',
  P7: 'each list the game sends fits the uniform and covers the indices the program reads',
};
const res = [];
for (const id of Object.keys(CLAIMS)) {
  const l = failures[id], found = l.length ? 'REFUTED' : 'PROVED';
  if (!mutation || id === mutation) res.push(found === EXPECTED[id]);
  console.log(`${found === 'PROVED' ? 'TESTED' : 'REFUTED'} ${id} ${CLAIMS[id]} (${which}${mutation ? ', --muta=' + mutation : ''})`);
  for (const d of l.slice(0, 10)) console.log('   ', d);
}
console.log(`    ${B.programas.size} programs, ${used.size} with a requested uniform; at most ${maxA} samplers in one stage, ${maxV} vectors in the vertex shader, ${maxF} in the fragment shader, ${maxFT} with tables; ${frames} frames, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(res.every(Boolean) ? 0 : 1);
