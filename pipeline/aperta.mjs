import { readFileSync, writeFileSync } from 'node:fs'; import { gzipSync, gunzipSync } from 'node:zlib'; import { pathToFileURL } from 'node:url';
const SIZES = { 5126: 4, 5125: 4, 5123: 2, 5122: 2, 5121: 1, 5120: 1 }, COLUMNS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const json = (b, i, n) => JSON.parse(b.subarray(i, i + n).toString()), indexColumn = (i, t, w) => t % 3 ? [i, t, 1, w] : [i, t / 3, 3, w];
function columnsOf(b) {
  if (b.toString('latin1', 0, 4) === 'glTF') {
    const n = b.readUInt32LE(12), J = json(b, 20, n), o = 28 + n, seenViews = new Set(), L = [];
    for (const a of J.accessors) { if (seenViews.has(a.bufferView)) continue; seenViews.add(a.bufferView); const v = J.bufferViews[a.bufferView], w = SIZES[a.componentType], i = o + (v.byteOffset || 0), stride = v.byteStride || w * COLUMNS[a.type]; L.push(a.type === 'SCALAR' ? indexColumn(i, v.byteLength / w | 0, w) : [i, v.byteLength / stride | 0, stride / w, w]); }
    return L;
  }
  const n = b.readUInt32LE(0), J = json(b, 4, n), o = 4 + n, ix = q => q < 65536 ? 2 : 4;
  if (J.pecas) return J.pecas.flatMap(q => [[o + q.p, q.n, 4, 2], J.leve ? [o + q.q, q.n, 3, 1] : [o + q.q, q.n, 4, 2], [o + q.c, q.n, 4, 1], [o + q.a, q.n, 4, 1], J.leve ? [o + q.i, q.ni, 1, ix(q.n)] : indexColumn(o + q.i, q.ni, ix(q.n))]);
  const merged = L => { if (!J.comum) return L; const r = []; for (const q of [...new Map(L.map(q => [q[0], q])).values()].sort((a, b) => a[0] - b[0])) { const u = r[r.length - 1]; if (u && u[2] === q[2] && u[3] === q[3] && u[4] === q[4] && u[0] + u[1] * u[2] * u[3] === q[0]) u[1] += q[1]; else r.push([...q]); } return r.map(q => q.slice(0, 4)); };
  if (J.obras) return merged((J.comum || []).concat(J.obras.flatMap(q => q.malhas).filter(g => g.de === undefined)).flatMap(g => { if (J.comum) return [[o + g.p, g.n * 3, 1, 2, 'p'], [o + g.N, g.n * 3, 1, 1, 'N'], [o + g.c, g.n * 3, 1, 1, 'c'], [o + g.u, g.n * 2, 1, 2, 'u'], [o + g.k, g.n, 1, 2, 'k'], [...indexColumn(o + g.i, g.t, ix(g.n)), 'i']]; const col = (i, k, w) => Array.from({ length: k }, (_, c) => [o + i + c * g.n * w, g.n, 1, w]); return [...col(g.p, 3, 2), ...col(g.N, 3, 1), ...col(g.c, 3, 1), ...col(g.u, 2, 2), ...col(g.k, 1, 2), indexColumn(o + g.i, g.t, ix(g.n))]; }));
  throw Error('unknown format');
}
function transpose(s, d, [start, n, c, w], back) {
  const N = n * c, M = 2 ** (8 * w);
  for (let k = 0, j = start; k < c; k++) for (let i = 0, a = 0; i < n; i++, j++) {
    const e = start + (i * c + k) * w; if (back) { let v = 0; for (let q = w; q--;) v = v * 256 + s[j + q * N]; a = (a + v) % M; for (let q = 0, x = a; q < w; q++, x = Math.floor(x / 256)) d[e + q] = x % 256; }
    else { let v = 0; for (let q = w; q--;) v = v * 256 + s[e + q]; for (let q = 0, x = (v - a + M) % M; q < w; q++, x = Math.floor(x / 256)) d[j + q * N] = x % 256; a = v; }
  }
}
export function pack(b, L = columnsOf(b)) {
  const ordered = [...L].sort((p, q) => p[0] - q[0]); ordered.reduce((e, [i, n, c, w]) => { if (i < e || i + n * c * w > b.length) throw Error('overlapping columns'); return i + n * c * w; }, 0);
  const d = Buffer.from(b); for (const q of L) transpose(b, d, q); const v = Buffer.from(d); for (const q of L) transpose(d, v, q, 1); if (!v.equals(b)) throw Error('did not come back equal');
  const j = Buffer.from(JSON.stringify(L)), f = Buffer.alloc((4 - j.length % 4) % 4, 32), h = Buffer.from('PLN1\0\0\0\0', 'latin1'); h.writeUInt32LE(j.length + f.length, 4); return gzipSync(Buffer.concat([h, j, f, d]), { level: 9 });
}
export function unpack(b) { const n = b.readUInt32LE(4), L = json(b, 8, n), s = b.subarray(8 + n), v = Buffer.from(s); for (const q of L) transpose(s, v, q, 1); return v; }
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) for (const f of process.argv.slice(2)) {
  let b = readFileSync(f); const before = b.length; if (b[0] === 31 && b[1] === 139) b = gunzipSync(b); if (b.toString('latin1', 0, 4) === 'PLN1') { console.log(f, 'already packed'); continue; }
  const z = pack(b); writeFileSync(f, z); console.log(f, (before / 1e6).toFixed(2), '>', (z.length / 1e6).toFixed(2), 'MB');
}
