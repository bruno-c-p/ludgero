import fs from 'fs'; import { fileURLToPath } from 'url'; import { open } from '../dados/pln.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), G = ROOT + 'game/blood/', MUTATED = process.argv.includes('--muta');
const world = fs.readFileSync(ROOT + 'blood/jogo/mundo.blood', 'utf8'), constant = n => +world.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const LX = constant('LADO_X'), LZ = constant('LADO_Z');
const res = [], report = (expected, id, v, claim, r = []) => res.push({ expected, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });

let d = fs.readFileSync(G + 'beira.bin'); const nb = d.readUInt32LE(0), B = [];
for (let k = 0; k < nb; k++) { const o = 4 + k * 12; B.push({ i: d.readUInt16LE(o), j: d.readUInt16LE(o + 2), at: d.readUInt32LE(o + 4), t: d.readUInt32LE(o + 8) }); }
const W = JSON.parse(fs.readFileSync(G + 'mundo.json', 'utf8')), curb = W.mesh.curb.map(q => [...q]); let g = open(fs.readFileSync(G + 'guias.bin')).d;
if (MUTATED) { B[0].t += 1; B.push({ ...B[1] }); B[2].j = 999; curb[0][3] += 1; curb[1][1] += 3; g = g.subarray(0, g.length - 8); }
const ZEROED = process.argv.includes('--no-cut'); if (ZEROED) { g = Buffer.from(g); for (let o = 0; o < g.length; o += 2) if (g.readUInt16LE(o) === 0) g.writeUInt16LE(1, o); }

{ const r = []; let end = 4 + nb * 12; for (const q of B) { if (q.at + q.t > d.length) r.push(`(${q.i}, ${q.j}) runs past the end`); end = Math.max(end, q.at + q.t); } const used = new Uint8Array(d.length); used.fill(1, 0, 4 + nb * 12); for (const q of B) used.fill(1, q.at, Math.min(d.length, q.at + q.t)); const s = used.indexOf(0); if (s >= 0) r.push(`byte ${s} without an owner`);
  report('PROVED', 'E0', !r.length, `the ${nb} blocks of beira.bin fall inside the file and cover everything after the index`, r); }
{ const r = [], seen = new Set(); for (const q of B) { const k = q.i + ',' + q.j; if (seen.has(k)) r.push(`(${k}) repeated`); seen.add(k); if (q.i >= LX / 64 || q.j >= LZ / 64) r.push(`(${k}) outside the world of ${LX / 64} x ${LZ / 64} blocks`); }
  report('PROVED', 'E1', !r.length, `each 64 m block appears once (Beira.brota takes the first) and is inside the world`, r); }
{ const r = []; for (const q of B) { if (q.at + q.t > d.length) continue; let n; try { n = open(d.subarray(q.at, q.at + q.t)).d.length; } catch { n = -1; } if (n !== 65536) r.push(`(${q.i}, ${q.j}): ${n} bytes`); }
  report('PROVED', 'E2', !r.length, 'every block opens to exactly 65536 bytes, which is what Beira.marca indexes', r); }

{ const r = []; let at = 0; for (const [i, j, o, n] of curb) { if (o !== at) r.push(`(${i}, ${j}) starts at ${o}, the previous one ended at ${at}`); at = o + n * 8; } if (at !== g.length) r.push(`ends at ${at}, guias.bin has ${g.length}`);
  report('PROVED', 'U0', !r.length, `the ${curb.length} blocks of mesh.curb are contiguous and cover the ${g.length} bytes of guias.bin (Guias.de silently cuts what goes past)`, r); }
{ const r = [], seen = new Set(); for (const [i, j] of curb) { const k = i + ',' + j; if (seen.has(k)) r.push(`(${k}) repeated`); seen.add(k); if (i < 0 || j < 0 || i >= LX / 256 || j >= LZ / 256) r.push(`(${k}) outside the world`); }
  report('PROVED', 'U1', !r.length, 'each curb block appears once and is in the world', r); }
{ let zero = 0, full = 0, band = 0; for (const [, , o, n] of curb) for (let q = 0; q < n * 4 && o + q * 2 + 2 <= g.length; q++) { const v = g.readUInt16LE(o + q * 2); if (v === 0) zero++; else if (v === 65535) full++; else if (v <= 20) band++; }
  report('REFUTED', 'U2', !zero && !full, `no curb point is stuck at -1 m or at the top of the u16 (at exactly -1 m: ${zero}; between -1 and -0.9 m: ${band}; no topo: ${full})`); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
