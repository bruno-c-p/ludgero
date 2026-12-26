// Aperta arquivos de malha sem perder nada: guarda diferenças entre vértices vizinhos em vez dos valores, separa os bytes e passa gzip. game/js/aperto.js desfaz.
//   node pipeline/aperta.mjs arquivo.bin ...      regrava cada um; o que já está apertado fica como está
// Conhece três formatos: GLB (game/arv), veículos (game/data/frota) e quadras da cidade (game/arv/q).
import { readFileSync, writeFileSync } from 'node:fs'; import { gzipSync, gunzipSync } from 'node:zlib'; import { pathToFileURL } from 'node:url';
const TAM = { 5126: 4, 5125: 4, 5123: 2, 5122: 2, 5121: 1, 5120: 1 }, COL = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const json = (b, i, n) => JSON.parse(b.subarray(i, i + n).toString()), indice = (i, t, w) => t % 3 ? [i, t, 1, w] : [i, t / 3, 3, w];
function listas(b) {
  if (b.toString('latin1', 0, 4) === 'glTF') {
    const n = b.readUInt32LE(12), J = json(b, 20, n), o = 28 + n, vistas = new Set(), L = [];
    for (const a of J.accessors) { if (vistas.has(a.bufferView)) continue; vistas.add(a.bufferView); const v = J.bufferViews[a.bufferView], w = TAM[a.componentType], i = o + (v.byteOffset || 0), passo = v.byteStride || w * COL[a.type]; L.push(a.type === 'SCALAR' ? indice(i, v.byteLength / w | 0, w) : [i, v.byteLength / passo | 0, passo / w, w]); }
    return L;
  }
  const n = b.readUInt32LE(0), J = json(b, 4, n), o = 4 + n, ix = q => q < 65536 ? 2 : 4;
  if (J.pecas) return J.pecas.flatMap(q => [[o + q.p, q.n, 4, 2], J.leve ? [o + q.q, q.n, 3, 1] : [o + q.q, q.n, 4, 2], [o + q.c, q.n, 4, 1], [o + q.a, q.n, 4, 1], J.leve ? [o + q.i, q.ni, 1, ix(q.n)] : indice(o + q.i, q.ni, ix(q.n))]);
  const so = L => { if (!J.comum) return L; const r = []; for (const q of [...new Map(L.map(q => [q[0], q])).values()].sort((a, b) => a[0] - b[0])) { const u = r[r.length - 1]; if (u && u[2] === q[2] && u[3] === q[3] && u[4] === q[4] && u[0] + u[1] * u[2] * u[3] === q[0]) u[1] += q[1]; else r.push([...q]); } return r.map(q => q.slice(0, 4)); }; // com peças divididas, duas malhas podem apontar para o mesmo trecho, e trechos vizinhos do mesmo tipo viram um
  if (J.obras) return so((J.comum || []).concat(J.obras.flatMap(q => q.malhas).filter(g => g.de === undefined)).flatMap(g => { if (J.comum) return [[o + g.p, g.n * 3, 1, 2, 'p'], [o + g.N, g.n * 3, 1, 1, 'N'], [o + g.c, g.n * 3, 1, 1, 'c'], [o + g.u, g.n * 2, 1, 2, 'u'], [o + g.k, g.n, 1, 2, 'k'], [...indice(o + g.i, g.t, ix(g.n)), 'i']]; const col = (i, k, w) => Array.from({ length: k }, (_, c) => [o + i + c * g.n * w, g.n, 1, w]); return [...col(g.p, 3, 2), ...col(g.N, 3, 1), ...col(g.c, 3, 1), ...col(g.u, 2, 2), ...col(g.k, 1, 2), indice(o + g.i, g.t, ix(g.n))]; }));
  throw Error('formato desconhecido');
}
function troca(s, d, [ini, n, c, w], volta) {
  const N = n * c, M = 2 ** (8 * w);
  for (let k = 0, j = ini; k < c; k++) for (let i = 0, a = 0; i < n; i++, j++) {
    const e = ini + (i * c + k) * w; if (volta) { let v = 0; for (let q = w; q--;) v = v * 256 + s[j + q * N]; a = (a + v) % M; for (let q = 0, x = a; q < w; q++, x = Math.floor(x / 256)) d[e + q] = x % 256; }
    else { let v = 0; for (let q = w; q--;) v = v * 256 + s[e + q]; for (let q = 0, x = (v - a + M) % M; q < w; q++, x = Math.floor(x / 256)) d[j + q * N] = x % 256; a = v; }
  }
}
// b: Buffer do arquivo sem compactar. Devolve o que vai para o disco, já conferido
export function aperta(b, L = listas(b)) {
  const fim = [...L].sort((p, q) => p[0] - q[0]); fim.reduce((e, [i, n, c, w]) => { if (i < e || i + n * c * w > b.length) throw Error('trechos que se cruzam'); return i + n * c * w; }, 0);
  const d = Buffer.from(b); for (const q of L) troca(b, d, q); const v = Buffer.from(d); for (const q of L) troca(d, v, q, 1); if (!v.equals(b)) throw Error('não voltou igual');
  const j = Buffer.from(JSON.stringify(L)), f = Buffer.alloc((4 - j.length % 4) % 4, 32), h = Buffer.from('PLN1\0\0\0\0', 'latin1'); h.writeUInt32LE(j.length + f.length, 4); return gzipSync(Buffer.concat([h, j, f, d]), { level: 9 });
}
// o caminho de volta: b já sem gzip
export function desaperta(b) { const n = b.readUInt32LE(4), L = json(b, 8, n), s = b.subarray(8 + n), v = Buffer.from(s); for (const q of L) troca(s, v, q, 1); return v; }
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) for (const f of process.argv.slice(2)) {
  let b = readFileSync(f); const era = b.length; if (b[0] === 31 && b[1] === 139) b = gunzipSync(b); if (b.toString('latin1', 0, 4) === 'PLN1') { console.log(f, 'já apertado'); continue; }
  const z = aperta(b); writeFileSync(f, z); console.log(f, (era / 1e6).toFixed(2), '>', (z.length / 1e6).toFixed(2), 'MB');
}
