import fs from 'fs'; import { fileURLToPath } from 'url'; import { abre } from './pln.mjs';
const ROOT = fileURLToPath(new URL('../../', import.meta.url)), MUTATED = process.argv.includes('--muta');
const folders = ['game/arv/c', 'game/arv/m'], files = ['game/arv/pombo.bin', ...folders.flatMap(p => fs.readdirSync(ROOT + p).filter(f => f.endsWith('.bin') && !f.endsWith('.b.bin')).map(f => `${p}/${f}`))];
const SIZE = { 5126: 4, 5125: 4, 5123: 2, 5122: 2, 5121: 1, 5120: 1 }, COLUMNS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const r = { G1: [], G2: [], G3: [], G4: [], G5: [] }; let primitives = 0, readCount = 0, m = MUTATED ? 1 : 0;
for (const f of files) {
  const { d } = abre(fs.readFileSync(ROOT + f)); if (d.toString('latin1', 0, 4) !== 'glTF') continue; readCount++;
  const n = d.readUInt32LE(12), J = JSON.parse(d.subarray(20, 20 + n)), b = d.subarray(28 + n), A = J.accessors.map(a => ({ ...a }));
  const locate = i => { const a = A[i], v = J.bufferViews[a.bufferView]; return { o: (v.byteOffset || 0) + (a.byteOffset || 0), n: a.count, a, v }; };
  for (const node of J.nodes) { if (node.mesh === undefined) continue; for (const p of J.meshes[node.mesh].primitives) {
    primitives++; const at = p.attributes, name = `${f}:${node.name}`;
    if (m === 2) A[p.indices].count += 1e6;
    if (m === 1) { A[p.indices].componentType = 5121; A[at.POSITION].count -= 1; J.bufferViews[A[at.NORMAL].bufferView] = { ...J.bufferViews[A[at.NORMAL].bufferView], byteStride: 8 }; }
    const pos = locate(at.POSITION), nv = pos.n, wide = A[p.indices].componentType === 5125, short = A[at.TEXCOORD_0].componentType === 5123;
    const want = [['POSITION', 12], ['NORMAL', 4], ['COLOR_0', 4], ['TEXCOORD_0', short ? 4 : 8]], bad = [];
    for (const [k, w] of want) { if (at[k] === undefined) { bad.push(k + ' missing'); continue; } const { a, v } = locate(at[k]); const t = SIZE[a.componentType] * COLUMNS[a.type]; if ((v.byteStride || t) !== w || t > w) bad.push(k); }
    {  }
    if (![5123, 5125].includes(A[p.indices].componentType)) bad.push('index of ' + SIZE[A[p.indices].componentType] + ' bytes');
    if (bad.length) r.G1.push(`${name} ${bad.join('/')}`);
    const mismatched = want.filter(([k]) => at[k] !== undefined && A[at[k]].count !== nv).map(([k]) => k); if (mismatched.length) r.G2.push(`${name} ${mismatched.join('/')}`);
    const ix = locate(p.indices), w = wide ? 4 : 2, outside = want.filter(([k, s]) => at[k] !== undefined && locate(at[k]).o + nv * s > b.length).map(([k]) => k); if (ix.o + ix.n * w > b.length) outside.push('indices'); if (outside.length) r.G3.push(`${name} ${outside.join('/')}`);
    else { let wrong = -1; for (let i = 0; i < ix.n; i++) { const x = wide ? b.readUInt32LE(ix.o + i * 4) : b.readUInt16LE(ix.o + i * 2); if (x >= nv) { wrong = x; break; } } if (wrong >= 0) r.G4.push(`${name} ${wrong} >= ${nv}`); }
    m = m && m < 2 ? m + 1 : 0;
  } }
}
const glb = f => { const { d } = abre(fs.readFileSync(ROOT + f)), n = d.readUInt32LE(12), J = JSON.parse(d.subarray(20, 20 + n)), b = d.subarray(28 + n);
  const table = (i, w) => { const a = J.accessors[i], v = J.bufferViews[a.bufferView], o = (v.byteOffset || 0) + (a.byteOffset || 0), t = SIZE[a.componentType], c = COLUMNS[a.type], stride = v.byteStride || t * c, l = [];
    for (let k = 0; k < a.count; k++) for (let e = 0; e < c; e++) { const at = o + k * stride + e * t; l.push(a.componentType === 5126 ? b.readFloatLE(at) : t === 4 ? b.readUInt32LE(at) : t === 2 ? (a.componentType === 5122 ? b.readInt16LE(at) : b.readUInt16LE(at)) / (a.normalized || a.componentType === 5123 && w ? 65535 : 1) : a.componentType === 5120 ? b.readInt8(at) : b[at]); } return l; };
  return J.nodes.filter(q => q.mesh !== undefined).flatMap(q => J.meshes[q.mesh].primitives.map(p => ({ nome: q.name, ix: table(p.indices), pos: table(p.attributes.POSITION), nor: table(p.attributes.NORMAL), color: table(p.attributes.COLOR_0), uv: table(p.attributes.TEXCOORD_0, true) }))); };
const ORIGINAL = Object.fromEntries(eval(fs.readFileSync(ROOT + 'pipeline/blood/modelos.py', 'utf8').match(/^MODELOS = (\[.*\])/m)[1]).map(m => [m.split('/').pop() + '.bin', `game/${m}.bin`]));
const near = (a, b, e) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= e);
for (const p of folders) for (const f of fs.readdirSync(ROOT + p).filter(f => f.endsWith('.bin') && !f.endsWith('.b.bin'))) {
  const c = glb(`${p}/${f}`), o = glb(ORIGINAL[f]); if (MUTATED && p.endsWith('c') && f === 'mesas.bin') c[0].ix[0] ^= 1;
  if (c.length !== o.length) { r.G5.push(`${p}/${f}: ${c.length} parts, original ${o.length}`); continue; }
  c.forEach((q, i) => { const e = []; if (q.nome !== o[i].nome) e.push('name'); if (!near(q.ix, o[i].ix, 0)) e.push('indices'); if (!near(q.pos, o[i].pos, 1 / 8192 + 1e-6)) e.push('position'); if (!near(q.nor, o[i].nor, 0)) e.push('normal'); if (!near(q.color, o[i].color, 0)) e.push('color'); if (!near(q.uv, o[i].uv, 1 / 32768 + 1e-6)) e.push('texture');
    if (e.length) r.G5.push(`${p}/${f}:${q.nome} ${e.join('/')}`); });
}
const line = (id, claim, l) => ({ id, v: l.length ? 'REFUTED' : 'PROVED', claim: claim + (l.length ? ` (${l.length}: ${l.slice(0, 3).join(', ')})` : '') });
const res = [
  line('G1', `the ${primitives} primitives of ${readCount} glTF files have position, normal, color and texture at the right size with no stride, and u16 or u32 indices, as le_glb assumes`, r.G1),
  line('G2', 'every attribute has as many values as the position', r.G2),
  line('G3', 'every table fits in the glTF binary block', r.G3),
  line('G4', "every index is smaller than the primitive's number of points", r.G4),
  line('G5', 'the copies in arv/c and arv/m have the parts, indices, normals and colors of the original, and position and texture within the rounding of modelos.py', r.G5),
];
let failed = 0; for (const x of res) { const matches = x.v === 'PROVED'; if (!matches) failed++; console.log(`${x.v} ${x.id} ${x.claim}${matches ? '' : ' [expected PROVED]'}`); }
process.exit(failed ? 1 : 0);
