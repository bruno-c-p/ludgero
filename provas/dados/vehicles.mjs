import fs from 'fs'; import { fileURLToPath } from 'url'; import { open } from './pln.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), MUTATED = process.argv.includes('--muta');
const files = [...fs.readdirSync(ROOT + 'game/data/frota').map(f => 'game/data/frota/' + f), ...fs.readdirSync(ROOT + 'game/blood').filter(f => /\.bin$/.test(f) && !f.endsWith('.b.bin')).map(f => 'game/blood/' + f)];
const r = { K0: [], K1: [], K2: [], K3: [] }; let readCount = 0, partCount = 0, m = MUTATED ? 0 : -1;
for (const f of files) {
  const { d, truncated } = open(fs.readFileSync(ROOT + f)); if (truncated) { r.K0.push(f); continue; }
  if (d.length < 8) continue; const n = d.readUInt32LE(0); if (n > d.length - 4 || d[4] !== 123) continue;
  let j; try { j = JSON.parse(d.subarray(4, 4 + n)); } catch { continue; } if (!Array.isArray(j.pecas)) continue;
  readCount++; const b = Buffer.from(d.subarray(4 + n)), light = 'leve' in j;
  for (const q of j.pecas) {
    partCount++; const nv = q.n, wide = nv >= 65536, w = wide ? 4 : 2; let ni = q.ni;
    if (m === 1) ni += 3 * Math.floor(((b.length - q.i) / w - q.ni) / 3) + 1;
    const ends = { p: q.p + nv * 8, q: q.q + nv * (light ? 3 : 8), c: q.c + nv * 4, a: q.a + nv * 4, i: q.i + ni * w };
    if (m === 0) ends.a = b.length + 1;
    const overflow = Object.entries(ends).filter(([, e]) => e > b.length).map(([k]) => k);
    if (overflow.length) { r.K1.push(`${f}:${q.nome} ${overflow.join('')}`); if (m === 0) m = 1; continue; }
    if (ni % 3) r.K2.push(`${f}:${q.nome} ni=${ni}`);
    const ix = new Array(ni); for (let i = 0; i < ni; i++) ix[i] = wide ? b.readUInt32LE(q.i + i * 4) : b.readUInt16LE(q.i + i * 2);
    if (light) { let a = 0, top = 0; for (let i = 0; i < ni; i++) { const s = ix[i], x = (top - (wide ? (s - a) >>> 0 : (s - a) & 0xffff)) >>> 0; a = s; if (x >= top) top = x + 1 >>> 0; ix[i] = x; } }
    if (m === 2) ix[0] = nv;
    const wrong = ix.findIndex(x => x >= nv); if (wrong >= 0) r.K3.push(`${f}:${q.nome} index ${ix[wrong]} >= ${nv}`);
    if (m === 1 || m === 2) m++;
  }
}
if (MUTATED) { const j = Buffer.from('[[0,4,1,2]]'), h = Buffer.alloc(8); h.write('PLN1'); h.writeUInt32LE(j.length, 4); if (open(Buffer.concat([h, j, Buffer.alloc(5)])).truncated) r.K0.push('made by hand'); }
const line = (id, ok, claim, l) => ({ id, v: ok ? 'PROVED' : 'REFUTED', claim: claim + (l.length ? ` (${l.length}: ${l.slice(0, 3).join(', ')})` : '') });
const res = [
  line('K0', !r.K0.length, 'no PLN1 mesh file has a table past its end', r.K0),
  line('K1', !r.K1.length, `the tables of the ${partCount} parts in ${readCount} files fit in the file, with the index width that nv >= 65536 chooses`, r.K1),
  line('K2', !r.K2.length, 'the number of indices of every part is a multiple of 3', r.K2),
  line('K3', !r.K3.length, 'every index of every part, once undone, is smaller than its number of points', r.K3),
];
const EXPECTED = { K0: 'PROVED', K1: 'PROVED', K2: 'PROVED', K3: 'PROVED' };
let failed = 0; for (const x of res) { const matches = x.v === EXPECTED[x.id]; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${EXPECTED[x.id]}]`}`); }
process.exit(failed ? 1 : 0);
