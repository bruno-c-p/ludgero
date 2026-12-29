import fs from 'fs'; import { fileURLToPath } from 'url'; import { open } from '../dados/pln.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), Q = ROOT + 'game/arv/q/', MUTATED = process.argv.includes('--muta');
const world = fs.readFileSync(ROOT + 'blood/jogo/mundo.blood', 'utf8'), constant = n => +world.match(new RegExp(`const ${n}: \\w+ = (-?[\\d.]+)`))[1];
const X0 = constant('X0'), Z0 = constant('Z0'), LX = constant('LADO_X'), LZ = constant('LADO_Z'), inside = (x, z) => x >= X0 && x <= X0 + LX && z >= Z0 && z <= Z0 + LZ;
const QD = JSON.parse(fs.readFileSync(ROOT + 'game/blood/quadras.json', 'utf8')), LIST = JSON.parse(fs.readFileSync(Q + 'lista.json', 'utf8')).filter(q => q && typeof q === 'object' && !Array.isArray(q));
const res = [], report = (expected, id, v, claim, r = []) => res.push({ expected, id, v: v === true ? 'PROVED' : v === false ? 'REFUTED' : v, claim: claim + (r.length ? ` (${r.length}: ${r.slice(0, 4).join('; ')})` : '') });
const read = f => { const d = open(fs.readFileSync(f)).d, n = d.readUInt32LE(0); return { j: JSON.parse(d.subarray(4, 4 + n)), c: d.subarray(4 + n) }; };
if (MUTATED) { QD[0].obras.reverse(); QD[1].obras[0].fundo = [[999, 0, 0, 0, 0, 0, 0]]; QD.push({ ...QD[2], nome: 'none' }); for (const q of QD) for (const o of q.obras) for (const v of o.fundo || []) if (v.length < 7) v.push(0, 0); }

const r = { arq: [], obra: [], tab: [], tinta: [], ind: [], M: [], de: [] };
let meshes = 0;
for (const q of QD) for (const [folder, name] of [['', 'near'], ['longe/', 'far']]) {
  const f = Q + folder + q.nome + '.bin'; if (!fs.existsSync(f)) { r.arq.push(`${folder}${q.nome}.bin missing`); continue; }
  const { j, c } = read(f);
  if (MUTATED && q === QD[3] && !folder) { j.obras.flatMap(o => o.malhas || []).find(g => g.de === undefined).T = []; }
  if (MUTATED && q === QD[4] && !folder) { const g = j.obras.flatMap(o => o.malhas || []).find(g => g.de === undefined); g.n -= 1; g.M = [[1, 2, 3, 4, 5, 6, 7]]; }
  if (j.obras.length !== q.obras.length) r.obra.push(`${q.nome} ${name}: ${j.obras.length} buildings, quadras.json ${q.obras.length}`);
  else j.obras.forEach((o, k) => { const a = q.obras[k]; if (JSON.stringify([o.a, o.b]) !== JSON.stringify([a.a, a.b])) r.obra.push(`${q.nome} ${name} building ${k}`); });
  for (const o of j.obras) for (const g of o.malhas || []) {
    meshes++; let b = g; if (g.de !== undefined) { b = j.comum?.[g.de]; if (!b) { r.de.push(`${q.nome} de ${g.de}`); continue; } }
    for (const M of g.M || []) if (!(M.length >= 3 && M.length <= 5 || M.length >= 12)) r.M.push(`${q.nome}: M de ${M.length}`);
    const n = b.n, w = n < 65536 ? 2 : 4; if (b.t % 3) r.tab.push(`${q.nome}: t ${b.t}`);
    for (const [at, size, s] of [[b.p, 6 * n, 'p'], [b.N, 3 * n, 'N'], [b.c, 3 * n, 'c'], [b.u, 4 * n, 'u'], [b.k, 2 * n, 'k'], [b.i, b.t * w, 'i']]) if (!(at >= 0 && at + size <= c.length)) { r.tab.push(`${q.nome} ${name}: ${s} [${at}, ${at + size}) de ${c.length}`); }
    if (b.k + 2 * n <= c.length) for (let i = 0; i < n; i++) if (c.readUInt16LE(b.k + i * 2) >= (b.T || []).length) { r.tinta.push(`${q.nome} ${name}: paint ${c.readUInt16LE(b.k + i * 2)} de ${(b.T || []).length}`); break; }
    if (b.i + b.t * w <= c.length) for (let i = 0; i < b.t; i++) if (c.readUIntLE(b.i + i * w, w) >= n) { r.ind.push(`${q.nome} ${name}`); break; }
  }
}
{ const has = new Set(QD.map(q => q.nome)), extra = [...fs.readdirSync(Q).filter(f => f.endsWith('.bin')), ...fs.readdirSync(Q + 'longe').filter(f => f.endsWith('.bin')).map(f => 'longe/' + f)].filter(f => !has.has(f.replace(/^longe\//, '').replace(/\.bin$/, '')));
  report('PROVED', 'Q0', !r.arq.length && !extra.length, `the ${QD.length} blocks have arv/q/<name>.bin and longe/<name>.bin, with no extra file`, [...r.arq, ...extra.map(f => f + ' extra')]); }
{ const f = []; if (LIST.length !== QD.length) f.push(`list ${LIST.length}, blocks ${QD.length}`); LIST.forEach((l, k) => { if (QD[k] && (l.nome !== QD[k].nome || l.obras.length !== QD[k].obras.length)) f.push(`${k}: ${l.nome} / ${QD[k].nome}`); }); QD.forEach(q => { if (!inside(...q.c)) f.push(`${q.nome} outside`); });
  report('PROVED', 'Q1', !f.length, `quadras.json has the ${LIST.length} blocks of lista.json in the same order, each with its center in the world`, f); }
report('PROVED', 'Q2', !r.obra.length, 'in every block, near and far, building k in the file has corners a and b of building k in quadras.json', r.obra);
report('PROVED', 'Q3', !r.tab.length && !r.de.length, `the ${meshes} meshes have the six tables inside the file, t a multiple of 3 and "de" inside comum (poe reads without checking)`, [...r.de, ...r.tab]);
report('PROVED', 'Q4', !r.tinta.length, 'every point points to a paint in the T list of its mesh', r.tinta);
report('PROVED', 'Q5', !r.ind.length, 'every index is smaller than n, at the width poe chooses (u16 below 65536 points)', r.ind);
report('PROVED', 'Q6', !r.M.length, 'every matrix M has 3 to 5 numbers, or 12 or more (with 6 to 11, poe reads t[11] out of range)', r.M);
{ const f = []; for (const q of QD) q.obras.forEach((o, k) => (o.fundo || []).forEach(v => { if (!(o.solidos?.[v[0]]?.length >= 6)) f.push(`${q.nome} building ${k}: solid ${v[0]} de ${o.solidos?.length ?? 0}`); }));
  report('PROVED', 'Q7', !f.length, 'every far box in the neighbourhoods points to a solid of 6 numbers in the same building', f); }
{ const MIN = +fs.readFileSync(ROOT + 'blood/jogo/cidade.blood', 'utf8').match(/let v = j\.nums\(q\)\n\s*if v\.len\(\) < (\d+) \{ continue \}/)[1], c = {}; let tot = 0;
  for (const q of QD) for (const o of q.obras) for (const v of o.fundo || []) { tot++; c[v.length] = (c[v.length] || 0) + 1; }
  const outside = Object.entries(c).filter(([n]) => +n < MIN).reduce((s, [, k]) => s + k, 0);
  report('PROVED', 'Q8', !outside, `of the ${tot} neighbourhood houses, ${outside} have a far box with fewer than ${MIN} numbers (no gable) and caixas() does not draw them`); }

{ const C = fs.readFileSync(ROOT + 'blood/jogo/cidade.blood', 'utf8'), res = c => +C.match(new RegExp(`c\\.fundo\\.${c}\\.reserve\\(([\\d_]+)\\)`))[1].replaceAll('_', ''), STRIDE = +fs.readFileSync(ROOT + 'blood/jogo/malha.blood', 'utf8').match(/const PASSO: u64 = (\d+)/)[1]; let v = 0, i = 0;
  for (const q of QD) for (const o of q.obras) for (const f of o.fundo || []) { const flat = Math.fround(Math.fround(f[2]) - Math.fround(o.solidos[f[0]][5])) < .5; v += flat ? 20 : 30; i += flat ? 30 : 42; }
  report('PROVED', 'Q9', v * STRIDE <= res('v') && i <= res('i') && res('v') < v * STRIDE * 1.1 && res('i') < i * 1.1, `the mesh of the far boxes (${v * STRIDE} numbers and ${i} indices) fits in the reserved space (${res('v')} and ${res('i')}), with less than 10% to spare`); }

let failed = 0; for (const x of res) { const matches = x.v === x.expected; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ` [expected ${x.expected}]`}`); }
process.exit(failed ? 1 : 0);
