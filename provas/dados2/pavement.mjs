import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { open } from '../dados/pln.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), G = ROOT + 'game/blood/', MUTATED = process.argv.includes('--muta');
const world = fs.readFileSync(ROOT + 'blood/jogo/mundo.blood', 'utf8'), constant = n => +world.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const X0 = constant('X0'), Z0 = constant('Z0'), LX = constant('LADO_X'), LZ = constant('LADO_Z');
const splitter = fs.readFileSync(ROOT + 'pipeline/blood/split_chunks.py', 'utf8'), XI = +splitter.match(/X, Z = ([-\d.]+), ([-\d.]+)/)[1], ZI = +splitter.match(/X, Z = ([-\d.]+), ([-\d.]+)/)[2], SLACK = +splitter.match(/MARGIN = ([\d.]+)/)[1];
const NEIGHBOURHOOD = +splitter.match(/\(c\[0\] \+ c\[1\]\) \/\/ (\d+), \(c\[4\] \+ c\[5\]\) \/\/ \d+, d$/m)[1];
const REACH = [...fs.readFileSync(ROOT + 'blood/jogo/pele.blood', 'utf8').matchAll(/=> Couro \{ ate: ([\d.]+)/g)].map(m => +m[1]), OPENING = +fs.readFileSync(ROOT + 'blood/jogo/piso.blood', 'utf8').match(/const PISO_ABRINDO: f32 = ([\d.]+)/)[1];
const distance = c => Math.hypot(Math.max(c[0] - XI, XI - c[1], 0), Math.max(c[4] - ZI, ZI - c[5], 0));
const groupOf = q => distance(q.c) <= (Math.min(REACH[q.k], OPENING) + 40) * SLACK ? 'startup' : [Math.floor((q.c[0] + q.c[1]) / NEIGHBOURHOOD), Math.floor((q.c[4] + q.c[5]) / NEIGHBOURHOOD)].join();

const d = fs.readFileSync(G + 'pele.bin'), n = d.readUInt32LE(0), base = 4 + n; let t = d.subarray(4, base); if (t[0] === 31) t = zlib.gunzipSync(t);
const J = JSON.parse(t), widths = J.larg, parts = [];
for (let p = 0; p < J.partes; p++) parts.push(fs.existsSync(G + `piso/${p}.bin`) ? fs.readFileSync(G + `piso/${p}.bin`) : null);
if (MUTATED) { J.blocos[0].c[4] += 900; J.blocos[1].at += 1; parts[J.blocos[2].p] = Buffer.from(parts[J.blocos[2].p]); J.blocos[3].nv -= 1; parts[J.partes - 1] = parts[J.partes - 1].subarray(0, parts[J.partes - 1].length - 1); J.postes.push(0); parts.push(null); }
const PORTED = new Set(['P3', 'P4', 'P5']);
const res = [], report = (expected, id, v, claim, r = []) => res.push({ expected: PORTED.has(id) && expected === 'PROVED' ? 'TESTED' : expected, id, v: v === true ? (PORTED.has(id) ? 'TESTED' : 'PROVED') : v === false ? 'REFUTED' : v, claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });

function corners(b, ni) { const f = new Uint32Array(ni); let top = 0; for (let k = 0; k < ni; k++) { const missing = (b[k] | b[k + ni] << 8 | b[k + ni * 2] << 16 | b[k + ni * 3] << 24) >>> 0; f[k] = (top - missing) >>> 0; if (missing === 0) top = (top + 1) >>> 0; } return { f, topo: top }; }
function positions(b, f, nv, L) {
  const from = new Uint32Array(nv * 3); let top = 0;
  for (let k = 0; k < f.length; k++) { const a = f[k]; if (a !== top) continue; top++; if (a === 0) continue; const t = (k / 3) | 0, p = f[t * 3 + (k + 1) % 3], q = f[t * 3 + (k + 2) % 3], i = a * 3, bs = p < a ? p : q < a ? q : a - 1; from[i] = from[i + 1] = from[i + 2] = bs; if (p >= a || q >= a) continue;
    let u = t; for (let s = 0; s < Math.min(t, 32); s++) { u--; const x = f[u * 3], y = f[u * 3 + 1], z = f[u * 3 + 2]; if ((x !== p && y !== p && z !== p) || (x !== q && y !== q && z !== q)) continue; const o = x !== p && x !== q ? x : y !== p && y !== q ? y : z; if (o === p || o === q) continue; from[i + 1] = q; from[i + 2] = o; break; } }
  const v = new Uint32Array(nv * 7); let at = f.length * 4;
  for (let c = 0; c < 7; c++) { const w = L[c]; if (!w) continue; const bits = w * 8, mask = w === 4 ? 0xffffffff : (1 << bits) - 1;
    for (let s = 0; s < 4 / w; s++) { const shift = s * bits; for (let k = 0; k < nv; k++) { let e = 0; for (let m = 0; m < w; m++) e = (e | b[at + k + m * nv] << (m * 8)) >>> 0; e = ((e >>> 1) ^ (0 - (e & 1))) >>> 0;
      if (k > 0) e = (e + (v[from[k * 3] * 7 + c] >>> shift) + (v[from[k * 3 + 1] * 7 + c] >>> shift) - (v[from[k * 3 + 2] * 7 + c] >>> shift)) >>> 0; v[k * 7 + c] = (v[k * 7 + c] | ((e & mask) << shift)) >>> 0; } at += w * nv; } }
  return { v, fim: at };
}

const bad = { arq: [], abre: [], curto: [], indice: [], topo: [], sobra: [], caixa: [], pedaco: [], mundo: [], tipo: [] }; const used = parts.map(p => p ? new Uint8Array(p.length) : null);
let worst = 0; const pieces = [];
J.blocos.forEach((q, i) => {
  if (q.k * 7 + 7 > widths.length) return bad.tipo.push(`${i}: k ${q.k}`);
  const P = parts[q.p]; if (!P || q.at + q.t > P.length) return bad.arq.push(`${i}: piece ${q.p} [${q.at}, ${q.at + q.t})`);
  used[q.p].fill(1, q.at, q.at + q.t);
  let b; try { b = open(P.subarray(q.at, q.at + q.t)).d; } catch (e) { return bad.abre.push(`${i}: ${e.message.slice(0, 30)}`); }
  const L = widths.slice(q.k * 7, q.k * 7 + 7), col = L.filter(w => w > 0).length; if (b.length < (q.ni + col * q.nv) * 4) return bad.curto.push(`${i}: ${b.length} bytes`);
  const { f, topo: top } = corners(b, q.ni); if (top !== q.nv) bad.topo.push(`${i}: ${top} new points, nv ${q.nv}`);
  for (let k = 0; k < q.ni; k++) if (f[k] >= q.nv) { bad.indice.push(`${i}: index ${f[k]} de ${q.nv}`); break; }
  const { v, fim: end } = positions(b, f, q.nv, L); if (end !== b.length) bad.sobra.push(`${i}: reads ${end} de ${b.length}`);
  const [x0, x1, y0, y1, z0, z1] = q.c; let m = 0;
  for (let k = 0; k < q.nv; k++) { const x = (v[k * 7] | 0) / 1024, y = (v[k * 7 + 1] | 0) / 1024, z = (v[k * 7 + 2] | 0) / 1024; m = Math.max(m, x0 - x, x - x1, y0 - y, y - y1, z0 - z, z - z1);
    if (!(x >= X0 && x <= X0 + LX && z >= Z0 && z <= Z0 + LZ)) { bad.mundo.push(`${i}: (${x}, ${z})`); break; } }
  worst = Math.max(worst, m); if (m > 1) bad.caixa.push(`${i}: sticks out ${m.toFixed(1)} m from the box`);
  (pieces[q.p] ||= new Set()).add(groupOf(q));
});
{ const r = []; parts.forEach((p, k) => { if (!p) r.push(`piso/${k}.bin missing`); }); const extra = fs.readdirSync(G + 'piso').filter(f => !/^\d+\.bin$/.test(f) || +f.split('.')[0] >= J.partes); r.push(...extra.map(f => `piso/${f} extra`));
  report('PROVED', 'P0', !r.length, `pele.bin says ${J.partes} pieces and piso/ has exactly 0..${J.partes - 1}`, r); }
report('PROVED', 'P1', !bad.arq.length && !bad.tipo.length, `the ${J.blocos.length} blocks have a material with a width in larg and fall whole inside their piece`, [...bad.tipo, ...bad.arq]);
report('PROVED', 'P2', !bad.abre.length && !bad.curto.length, 'every block opens and has the bytes Piso.comeca demands', [...bad.abre, ...bad.curto]);
report('PROVED', 'P3', !bad.topo.length && !bad.indice.length, 'in every block the corners bring exactly nv new points and no index goes past nv', [...bad.topo, ...bad.indice]);
report('PROVED', 'P4', !bad.sobra.length, 'pontos_do_piso reads each block to the last byte, with nothing left over', bad.sobra);
report('PROVED', 'P5', !bad.mundo.length && !bad.caixa.length, `every point of every block is inside the world and less than 1 m from the block's box (worst: ${worst.toFixed(3)} m)`, [...bad.mundo, ...bad.caixa]);
{ const r = []; let seen = false, startupEnd = 0; pieces.forEach((s, k) => { if (!s) return; if (s.size > 1) r.push(`${k}: ${[...s].join(' | ')}`); if (s.has('startup')) { if (seen) r.push(`${k}: startup after another`); startupEnd = k + 1; } else seen = true; });
  report('PROVED', 'P6', !r.length, `each file in piso/ holds blocks of a single group from split_chunks.py, and the ${startupEnd} of the startup come first`, r); }
{ const r = []; used.forEach((u, k) => { if (!u) return; const s = u.indexOf(0); if (s >= 0) r.push(`${k}: byte ${s} de ${u.length} without a block`); }); report('PROVED', 'P7', !r.length, 'no piece has a byte that no block reads', r); }
{ const r = []; let end = 0; for (const m of Object.values(J.mapas)) for (const q of m.l || [m]) end = Math.max(end, q.at + q.t); if (end !== d.length - base) r.push(`maps up to ${end}, body ${d.length - base}`);
  if (J.postes.length % 6) r.push(`${J.postes.length} lamp post numbers`); for (let k = 0; k + 5 < J.postes.length; k += 6) { const [x, , z] = J.postes.slice(k, k + 3); if (!(x >= X0 && x <= X0 + LX && z >= Z0 && z <= Z0 + LZ)) { r.push(`lamp post ${k / 6}: (${x}, ${z})`); break; } }
  for (const [name, m] of Object.entries(J.mapas)) if (m.w) { const b = open(d.subarray(base + m.at, base + m.at + m.t)).d; if (b.length !== m.w * m.h * m.c) r.push(`${name}: ${b.length} bytes, w*h*c = ${m.w * m.h * m.c}`); }
  report('PROVED', 'P8', !r.length, 'the maps cover the body of pele.bin to the end, each with w*h*c bytes, and the lamp posts are six numbers inside the world', r); }

{ const startupParts = new Set(J.blocos.filter(q => groupOf(q) === 'startup').map(q => q.p)), early = [...fs.readFileSync(G + 'somas.js', 'utf8').matchAll(/[|;"]piso\/(\d+)\.bin/g)].map(m => +m[1]);
  if (MUTATED) early.push(J.partes - 1);
  const r = early.filter(k => !startupParts.has(k)).map(k => `piso/${k}.bin`); report('PROVED', 'P9', !r.length && early.length > 0, `the ${early.length} pavement pieces in CEDO are among the ${startupParts.size} startup waits for`, r); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
