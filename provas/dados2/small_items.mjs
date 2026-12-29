import fs from 'fs'; import zlib from 'zlib'; import { fileURLToPath } from 'url'; import { open } from '../dados/pln.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), G = ROOT + 'game/blood/', MUTATED = process.argv.includes('--muta');
const res = [], report = (expected, id, v, claim, r = []) => res.push({ expected, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });
const readPart = f => { const d = fs.readFileSync(G + f), n = d.readUInt32LE(0); return { j: JSON.parse(d.subarray(4, 4 + n)), b: Buffer.from(open(d.subarray(4 + n)).d) }; };
const P = readPart('pecinhas.bin'), N = readPart('nave.bin');
let mountains = fs.readFileSync(G + 'serra.bin'), cow = zlib.gunzipSync(fs.readFileSync(ROOT + 'game/data/vaca.bin'));
const Q = fs.readFileSync(ROOT + 'blood/jogo/quadro.blood', 'utf8'), requested = new Set([...Q.matchAll(/miudo\(mut j, "(\w+)"/g), ...Q.matchAll(/miudos\.acha\("(\w+)"\)/g), ...Q.matchAll(/(?:\.\w+|_) => "(\w+)"/g), ...Q.matchAll(/\("(sirene_\w+)", /g)].map(m => m[1]));
for (const m of Q.matchAll(/if v\.oculos == 2 \{ "(\w+)" \} else \{ "(\w+)" \}/g)) requested.add(m[1]).add(m[2]);
if (MUTATED) { P.j.ni += 3; N.b.writeUInt32LE(N.j.nv, N.j.nv * 28); P.j.partes[0].nome = 'chapeu'; mountains = mountains.subarray(0, mountains.length - 1); cow = Buffer.from(cow); const k = cow.readUInt32LE(0), j = JSON.parse(cow.subarray(4, 4 + k)); cow.writeUInt16LE(j.n, 4 + k + j.ix); }

for (const [name, { j, b }, id] of [['pecinhas.bin', P, 'M0'], ['nave.bin', N, 'M1']]) {
  const r = []; if (b.length !== j.nv * 28 + j.ni * 4) r.push(`${b.length} bytes, nv*28+ni*4 = ${j.nv * 28 + j.ni * 4}`);
  else for (let k = 0; k < j.ni; k++) if (b.readUInt32LE(j.nv * 28 + k * 4) >= j.nv) { r.push(`index ${k}`); break; }
  if (j.ni % 3) r.push(`ni ${j.ni}`); for (const p of j.partes || []) if (p.ini + p.n > j.ni || p.ini % 3 || p.n % 3) r.push(`${p.nome} [${p.ini}, ${p.ini + p.n})`);
  for (let k = 0; k < j.nv * 3 && r.length === 0; k++) { const x = b.readFloatLE(((k / 3 | 0) * 7 + k % 3) * 4); if (!Number.isFinite(x)) r.push(`point ${k / 3 | 0}`); }
  report('PROVED', id, !r.length, `${name} has exactly nv*28 + ni*4 bytes, finite points, indices smaller than nv and the parts inside the ${j.ni} indices`, r);
}
{ const has = new Set(P.j.partes.map(p => p.nome)), r = [...requested].filter(n => !has.has(n)), extra = [...has].filter(n => !requested.has(n));
  report('PROVED', 'M2', !r.length, `the ${requested.size} names quadro.blood asks for are in pecinhas.bin` + (extra.length ? `; nobody asks for ${extra.join(', ')}` : ''), r.map(n => n + ' missing')); }
{ const r = [], a = mountains.readUInt32LE(0), per = mountains.readUInt32LE(4); if (per === 0 || a < 2) r.push(`${a} rings of ${per}`); if (mountains.length !== 8 + a * (per + 1) * 3) r.push(`${mountains.length} bytes, 8 + ${a} * ${per + 1} * 3 = ${8 + a * (per + 1) * 3}`);
  report('PROVED', 'M3', !r.length, `serra.bin has ${a} rings of ${per} + 1 points of 3 bytes, with nothing left over (Malha.montanhas divides by per)`, r); }
{ const r = [], k = cow.readUInt32LE(0), j = JSON.parse(cow.subarray(4, 4 + k)), b = 4 + k, L = cow.length - b;
  for (const [name, at, size] of [['points', 0, j.n * 12], ['nr', j.nr, j.n * 4], ['r', j.r, j.n], ['ix', j.ix, j.t * 2]]) if (at + size > L) r.push(`${name} [${at}, ${at + size}) de ${L}`);
  if (j.n > 65536 || j.t % 3) r.push(`n ${j.n}, t ${j.t}`); if (!r.length) { for (let i = 0; i < j.t; i++) if (cow.readUInt16LE(b + j.ix + i * 2) >= j.n) { r.push(`index ${i}`); break; } for (let i = 0; i < j.n * 3; i++) if (!Number.isFinite(cow.readFloatLE(b + i * 4))) { r.push(`point ${i / 3 | 0}`); break; } }
  report('PROVED', 'M4', !r.length, `vaca.bin has the four tables of Vacas.le inside the file, ${j.n} finite points and u16 indices smaller than n`, r); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
