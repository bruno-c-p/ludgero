import fs from 'fs'; import { gunzipSync } from 'zlib'; import { fileURLToPath } from 'url';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), D = ROOT + 'game/blood/chao/';
const source = fs.readFileSync(ROOT + 'blood/jogo/mundo.blood', 'utf8');
const k = n => +source.match(new RegExp(`const ${n}: \\w+ = (\\d+)`))[1];
const CX = k('CX'), CZ = k('CZ'), NORTH = k('NORTH'), EDGE_H = k('BEIRA_H'), POINTS_H = k('PONTOS_H'), TILES_H = k('LADRILHOS_H'), MASK_H = k('MASCARA_H'), FIELD_SIDE = k('LADO_CAMPO'), TILE = k('LADRILHO');
const i = process.argv.indexOf('--muta'), MUTATED = i > 0 ? +process.argv[i + 1] : -1;
const open = b => b[0] === 31 && b[1] === 139 ? gunzipSync(b) : b;
const res = [], report = (expected, id, ok, claim, r = []) => res.push({ expected, id, v: ok ? 'PROVED' : 'REFUTED', claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 4).join(', ')})` : '') });

const names = fs.readdirSync(D).filter(f => !f.endsWith('.b.bin')), want = new Set([...Array(CX * CZ).keys()].map(n => n - NORTH * CX + '.bin').concat('longe.bin'));
{ const r = [...names.filter(f => !want.has(f)).map(f => 'extra ' + f), ...[...want].filter(f => !names.includes(f)).map(f => 'missing ' + f)]; report('PROVED', 'C0', !r.length, `the chunks are exactly ${-NORTH * CX}..${(CZ - NORTH) * CX - 1} and longe`, r); }

const heights = [], r1 = [], r2 = [], r3 = [];
for (let id = 0; id < CX * CZ; id++) {
  const d = Buffer.from(open(fs.readFileSync(D + (id - NORTH * CX) + '.bin')));
  const nt = d.readUInt32LE(0), ns = d.readUInt32LE(4), maps = 8 + POINTS_H * 2, types = maps + TILES_H * 4 + MASK_H * 2, field = types + nt * TILE + ns * 256;
  if (id === MUTATED) { d.writeUInt16LE(9 + nt, maps); d.writeUInt16LE(ns + 1, maps + TILES_H * 2); d[8 + EDGE_H - 1] ^= 2; }
  const size = id === MUTATED ? d.length - 1 : d.length;
  if (size !== field + FIELD_SIDE * FIELD_SIDE * 3) r1.push(`${id}: ${size} != ${field + FIELD_SIDE * FIELD_SIDE * 3}`);
  for (let q = 0; q < TILES_H; q++) { const v = d.readUInt16LE(maps + q * 2); if (v >= 9 + nt) { r2.push(`${id}[${q}]=${v} nt=${nt}`); break; } }
  for (let q = 0; q < TILES_H; q++) { const v = d.readUInt16LE(maps + TILES_H * 2 + q * 2); if (v > ns) { r3.push(`${id}[${q}]=${v} ns=${ns}`); break; } }
  const h = new Uint16Array(POINTS_H);
  for (let y = 0; y < EDGE_H; y++) { let q = 0; for (let x = 0; x < EDGE_H; x++) { const o = y * EDGE_H + x, e = d[8 + o] | d[8 + POINTS_H + o] << 8; q = (q + ((e >> 1) ^ -(e & 1))) | 0; h[o] = ((y ? h[o - EDGE_H] : 0) + q) & 0xffff; } }
  heights[id] = h;
}
report('PROVED', 'C1', !r1.length, `the ${CX * CZ} chunks have the exact size Mundo.chega asks for`, r1);
report('PROVED', 'C2', !r2.length, 'every tile index in the chunks points to a tile that exists', r2);
report('PROVED', 'C3', !r3.length, 'every ledge index in the chunks points to one that exists', r3);
{ const r = [], L = EDGE_H - 1; let worst = 0;
  for (let j = 0; j < CZ; j++) for (let i = 0; i < CX; i++) { const a = heights[j * CX + i];
    if (i + 1 < CX) { const b = heights[j * CX + i + 1]; for (let y = 0; y < EDGE_H; y++) { const x = Math.abs(a[y * EDGE_H + L] - b[y * EDGE_H]); if (x) { worst = Math.max(worst, x); r.push(`${j * CX + i}|${j * CX + i + 1} y${y}`); break; } } }
    if (j + 1 < CZ) { const b = heights[(j + 1) * CX + i]; for (let x = 0; x < EDGE_H; x++) { const t = Math.abs(a[L * EDGE_H + x] - b[x]); if (t) { worst = Math.max(worst, t); r.push(`${j * CX + i}/${(j + 1) * CX + i} x${x}`); break; } } } }
  report('PROVED', 'C4', !r.length, 'the edge heights of each chunk equal those of its neighbour' + (r.length ? `, difference of up to ${worst} units` : ''), r); }
for (const [id, file, rows] of [['C5', D + 'longe.bin', CZ - NORTH], ['C6', D + '../north/coarse.bin', NORTH]]) { const d = open(fs.readFileSync(file)).subarray(0, MUTATED >= 0 ? -1 : undefined), n = (CX * 16 + 1) * (rows * 16 + 1), q = CX * 8 * rows * 8, w = CX * 32, h = rows * 32, want = 8 + n * 2 + q * 4 + w * h * 2;
  report('PROVED', id, d.length >= want && d.readUInt32LE(4) === rows, `${file.split('/').pop()} has ${d.length} bytes for ${rows} rows, Mundo.coarse asks for at least ${want}`); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
