import fs from 'node:fs'; import path from 'node:path'; import { gunzipSync } from 'node:zlib'; import { execFileSync } from 'node:child_process';
import { aperta, desaperta } from '../aperta.mjs'; import { splitSkin } from './pele_parte.mjs';
const [NORTH, WINDOW, OUTPUT] = process.argv.slice(2), Z0 = -3196, SHIFT = 2048, MESH_SPLIT = 4224, BORDER = 4228, B = p => path.join(p, 'game/blood');
const isOld = (x, z) => x > -1110 && x < -1066 && z > 3940 && z < 4002;
const isSouth = (z, cut) => z >= cut, read = f => { const d = fs.readFileSync(f), n = d.readUInt32LE(0), t = d.subarray(4, 4 + n); return [JSON.parse(t[0] === 31 ? gunzipSync(t) : t), d.subarray(4 + n)]; };
const assertSame = (a, b, o) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw Error(o + ' differs between the north and the window'); };
const unpack = z => { const b = gunzipSync(z); return b.toString('latin1', 0, 4) === 'PLN1' ? desaperta(b) : b; };
const archive = () => { const l = []; let n = 0; return { append: b => { l.push(b); n += b.length; return { at: n - b.length, t: b.length }; }, all: () => Buffer.concat(l) }; };
const filterRows = (l, n, keep) => { const r = []; for (let i = 0; i < l.length; i += n) if (keep(l, i)) for (let k = 0; k < n; k++) r.push(l[i + k]); return r; };
const write = (f, j, body) => { const c = Buffer.from(JSON.stringify(j)), h = Buffer.alloc(4); h.writeUInt32LE(c.length); fs.writeFileSync(f, Buffer.concat([h, c, body])); };
const blockIsSouth = q => q.c[4] >= MESH_SPLIT - 3;

function skin() {
  const [a, ca] = read(path.join(B(NORTH), 'pele.bin')), [b, cb] = read(path.join(B(WINDOW), 'pele.bin')), A = archive(); assertSame(a.larg, b.larg, 'the ground format');
  const partReader = p => { const l = []; return k => l[k] ||= fs.readFileSync(path.join(B(p), 'piso', k + '.bin')); }, blocks = [], counts = [0, 0];
  for (const [w, j, P] of [[0, a, partReader(NORTH)], [1, b, partReader(WINDOW)]]) for (const q of j.blocos) { if (blockIsSouth(q) !== !!w) continue; if (w && q.k === 5) throw Error('new sidewalk in the south: the owner map still has to be merged'); const { p, ...r } = q; blocks.push({ ...r, ...A.append(P(p).subarray(q.at, q.at + q.t)) }); counts[w]++; }
  blocks.sort((p, q) => p.k - q.k);
  const maps = {}; for (const [k, m] of Object.entries(a.mapas)) if (k !== 'chao') maps[k] = { ...m, ...A.append(ca.subarray(m.at, m.at + m.t)) };
  const where = [], types = []; for (const [w, j, c] of [[0, a, ca], [1, b, cb]]) for (const q of j.mapas.chao.l) { const d = gunzipSync(c.subarray(q.at, q.at + q.t)), n = d.length / 516;
    for (let i = 0; i < n; i++) { const o = d.readUInt32LE(i * 4) + w * SHIFT / 16 * 512; if (isSouth((o >> 9) * 16 + Z0, BORDER) !== !!w) continue; where.push(o); types.push(d.subarray(n * 4 + i * 512, n * 4 + i * 512 + 512)); } }
  maps.chao = { n: where.length, ...A.append(aperta(Buffer.concat([Buffer.from(Uint32Array.from(where).buffer), ...types]), [[0, where.length, 1, 4]])) };
  const poles = [...filterRows(a.postes, 6, (l, i) => !isSouth(l[i + 2], BORDER)), ...filterRows(b.postes, 6, (l, i) => isSouth(l[i + 2], BORDER))];
  console.log('ground:', counts.join(' + '), 'blocks,', where.length, 'floor squares,', poles.length / 6, 'postes', splitSkin({ larg: a.larg, blocos: blocks, mapas: maps, postes: poles }, A.all(), B(OUTPUT)));
}

function detail() {
  const [a, ca] = read(path.join(B(NORTH), 'detalhe.bin')), [b, cb] = read(path.join(B(WINDOW), 'detalhe.bin')), A = archive(), take = (c, q) => c.subarray(q.at, q.at + q.t), farCache = [], farBody = q => q.l === undefined ? ca : farCache[q.l] ||= fs.readFileSync(path.join(B(NORTH), 'detalhe', q.l + '.bin'));
  const rows = [...a.linhas], rowIndex = new Map(rows.map((l, i) => [l.join(), i])), rowFor = l => { const k = l.join(); if (!rowIndex.has(k)) { rowIndex.set(k, rows.length); rows.push(l); } return rowIndex.get(k); };
  const blocks = a.blocos.filter(q => !blockIsSouth(q) && !(isOld((q.c[0] + q.c[1]) / 2, (q.c[4] + q.c[5]) / 2) && q.c[2] > 380)).map(({ l, ...q }) => ({ ...q, ...A.append(take(farBody({ l }), q)) })), kept = blocks.length;
  for (const q of b.blocos.filter(blockIsSouth)) { const d = Buffer.from(unpack(take(cb, q)));
    for (let i = 0; i < q.nv; i++) { const t = d[i * 28 + 15]; if (t < 40 && t !== 20) d.writeUInt32LE(rowFor(b.linhas[d.readUInt32LE(i * 28 + 24)]), i * 28 + 24); }
    blocks.push({ ...q, ...A.append(aperta(d, [[0, q.nv, 7, 4], [q.nv * 28, q.ni / 3, 3, 4]])) }); }
  const merge = (k, n, x, z) => [...filterRows(a[k], n, (l, i) => !isSouth(l[i + z], BORDER) && !isOld(l[i + x], l[i + z])), ...filterRows(b[k], n, (l, i) => isSouth(l[i + z], BORDER))], mergePairs = (k, x, z) => [...a[k].filter(p => !isSouth(p[z], BORDER) && !isOld(p[x], p[z])), ...b[k].filter(p => isSouth(p[z], BORDER))];
  const mergeList = (qa, qb, T, n, x, z, unit) => { const decode = (c, q) => { const d = unpack(take(c, q)); return new T(d.buffer.slice(d.byteOffset, d.byteOffset + d.length)); }, r = T.from([...filterRows(decode(ca, qa), n, (l, i) => !isSouth(l[i + z] / unit, BORDER) && !isOld(l[i + x] / unit, l[i + z] / unit)), ...filterRows(decode(cb, qb), n, (l, i) => isSouth(l[i + z] / unit, BORDER))]); return [A.append(aperta(Buffer.from(r.buffer), [[0, r.length / n, n, 4]])), r.length / n]; };
  const pieces = a.pecas.map(p => { const q = b.pecas.find(q => q.nome === p.nome), near = { ...p.perto, ...A.append(take(ca, p.perto)) }, far = p.longe.at === p.perto.at ? near : { ...p.longe, ...A.append(take(ca, p.longe)) }; const [l, n] = q ? mergeList(p.lista, q.lista, Float32Array, 7, 0, 2, 1) : [A.append(take(ca, p.lista)), p.n]; return { ...p, perto: near, longe: far, lista: l, n }; });
  const added = Object.fromEntries(pieces.map((p, i) => [p.nome, p.n - a.pecas[i].n]).filter(p => p[1])); if (added.rua > 0) throw Error('street name sign in the south: the sign image still has to be merged');
  const [solids, n] = mergeList(a.solidos, b.solidos, Int32Array, 9, 0, 1, 1000), [ramps] = mergeList(a.rampas, b.rampas, Int32Array, 7, 0, 1, 10000);
  write(path.join(B(OUTPUT), 'detalhe.bin'), { rampas: ramps, vitrines: merge('vitrines', 6, 0, 1), postes: mergePairs('postes', 0, 2), manchas: merge('manchas', 2, 0, 1), claroes: merge('claroes', 4, 0, 2), linhas: rows, blocos: blocks, pecas: pieces, obj: a.obj, solidos: { ...solids, n }, fora: mergePairs('fora', 0, 1) }, A.all());
  console.log('details:', a.blocos.length, '>', kept, '+', blocks.length - kept, 'blocks,', rows.length - a.linhas.length, 'new rows,', a.solidos.n, '>', n, 'solids, extra pieces', JSON.stringify(added));
}

function verge() {
  const r = [], readPart = (p, w) => { const d = fs.readFileSync(path.join(B(p), 'beira.bin')); for (let k = 0; k < d.readUInt32LE(0); k++) { const o = 4 + k * 12, j = d.readUInt16LE(o + 2) + w * SHIFT / 64, at = d.readUInt32LE(o + 4); if (isSouth(j * 64 + Z0, BORDER) === !!w) r.push([d.readUInt16LE(o), j, d.subarray(at, at + d.readUInt32LE(o + 8))]); } return r.length; };
  const n = readPart(NORTH, 0); readPart(WINDOW, 1); const h = Buffer.alloc(4 + r.length * 12); h.writeUInt32LE(r.length, 0); let at = h.length; r.forEach(([i, j, z], k) => { const o = 4 + k * 12; h.writeUInt16LE(i, o); h.writeUInt16LE(j, o + 2); h.writeUInt32LE(at, o + 4); h.writeUInt32LE(z.length, o + 8); at += z.length; });
  fs.writeFileSync(path.join(B(OUTPUT), 'beira.bin'), Buffer.concat([h, ...r.map(q => q[2])])); console.log('verge grass:', n, '+', r.length - n, 'blocks');
}

function weeds() {
  const [a, ca] = read(path.join(B(NORTH), 'mato.bin')), [b, cb] = read(path.join(B(WINDOW), 'mato.bin')), A = unpack(ca), J = unpack(cb); assertSame(a.tipos.map(t => t.nome), b.tipos.map(t => t.nome), 'the plant list');
  const start = a.nv * 28 + a.ni * 4, cells = new Map(), counts = [0, 0]; for (const [w, d, o, n] of [[0, A, start, a.plantas], [1, J, b.nv * 28 + b.ni * 4, b.plantas]]) for (let i = 0; i < n; i++) { const p = d.subarray(o + i * 14, o + i * 14 + 14), x = p.readFloatLE(0), z = p.readFloatLE(4); if (isSouth(z, BORDER) !== !!w || !w && isOld(x, z)) continue; const k = Math.floor(x / 256) + ',' + Math.floor(z / 256); (cells.get(k) || cells.set(k, []).get(k)).push(p); counts[w]++; }
  const squares = [], L = []; for (const [k, l] of cells) { squares.push([...k.split(',').map(Number), l.length]); l.sort((p, q) => p[10] - q[10] || p.readFloatLE(0) - q.readFloatLE(0)); L.push(...l); }
  const cleared = [...a.limpos.filter(p => !isSouth(p[1], BORDER) && Math.hypot(p[0] + 1088, p[1] - 3959) > 140), ...b.limpos.filter(p => isSouth(p[1], BORDER))], body = aperta(Buffer.concat([A.subarray(0, start), ...L]), [[0, a.nv, 7, 4], [a.nv * 28, a.ni / 3, 3, 4], [start, L.length, 7, 2]]);
  write(path.join(B(OUTPUT), 'mato.bin'), { ...a, quadros: squares, limpos: cleared, plantas: L.length }, body); console.log('weeds:', counts.join(' + '), 'plants,', a.limpos.length, '>', cleared.length, 'fenced points');
}

const stitch = f => execFileSync('python3', ['-I', '-c', 'import sys, numpy as np\nfrom PIL import Image\nImage.MAX_IMAGE_PIXELS = None\na, b = (np.asarray(Image.open(f).convert("RGB")) for f in sys.argv[1:3]); c, d = map(int, sys.argv[4:6])\nImage.fromarray(np.vstack([a[:c], b[c - d:]])).save(sys.argv[3], lossless=True, quality=80, method=4)', ...[NORTH, WINDOW, OUTPUT].map(p => path.join(p, f)), (BORDER - Z0) / 2, SHIFT / 2].map(String));
const STEPS = { pele: skin, detalhe: detail, beira: verge, mato: weeds, campo: () => stitch('pipeline/raw/campo.webp'), quintal: () => stitch('game/blood/quintal.webp') };
for (const k of process.env.SO ? process.env.SO.split(',') : Object.keys(STEPS)) STEPS[k]();
