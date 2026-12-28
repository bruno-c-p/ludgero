import { gzipSync } from 'node:zlib'; import { MeshoptSimplifier as Simplifica } from '../simplificador.mjs';
export const JANELA = 32;
export function apertaPiso(v, I, larg) {
  const nv = v.length / 7, nt = I.length / 3, planos = [], lista = (n, f, w) => { const b = Buffer.alloc(n * w); for (let k = 0; k < n; k++) for (let q = 0, x = f(k); q < w; q++) b[k + q * n] = x >>> 8 * q & 255; planos.push(b); };
  const de = new Int32Array(nv * 3), H = new Uint32Array(nt * 3); let topo = 0;
  for (let t = 0; t < nt; t++) for (let e = 0; e < 3; e++) { const a = I[t * 3 + e]; H[t * 3 + e] = topo - a; if (a > topo) throw Error('ponto fora de ordem'); if (a < topo) continue; topo++;
    const b = I[t * 3 + (e + 1) % 3], c = I[t * 3 + (e + 2) % 3]; let p = [a - 1, a - 1, a - 1];
    if (b < a && c < a) { p = [b, b, b]; for (let u = t - 1; u >= 0 && u >= t - JANELA; u--) { const T = [I[u * 3], I[u * 3 + 1], I[u * 3 + 2]], o = T.findIndex(x => x !== b && x !== c); if (o >= 0 && T.includes(b) && T.includes(c)) { p = [b, c, T[o]]; break; } } } else if (b < a) p = [b, b, b]; else if (c < a) p = [c, c, c];
    de.set(p, a * 3); }
  if (topo !== nv) throw Error('ponto sem triângulo');
  lista(nt * 3, k => H[k], 4);
  for (let c = 0; c < 7; c++) { const w = larg[c]; if (!w) { for (let k = 0; k < nv; k++) if (v[k * 7 + c]) throw Error('coluna não é zero'); continue; }
    for (let s = 0; s < 32; s += w * 8) { const cima = 32 - w * 8, em = k => (k < 0 ? 0 : v[k * 7 + c] >>> s); lista(nv, k => { const e = (em(k) - em(de[k * 3]) - em(de[k * 3 + 1]) + em(de[k * 3 + 2])) << cima >> cima; return (e << 1 ^ e >> 31) >>> 0; }, w); } }
  return gzipSync(Buffer.concat(planos), { level: 9 });
}
const ERRO = .015, LE = { INT: 'getInt32', SHORT: 'getInt16', BYTE: 'getInt8', UBYTE: 'getUint8' };
export async function enxugaPiso(v, I, alem, erro = ERRO) {
  await Simplifica.ready; const nv = v.length / 7, d = new DataView(v.buffer, v.byteOffset, v.byteLength), nA = 3 + alem.length, P = new Float32Array(nv * 3), A = new Float32Array(nv * nA), zero = alem.map(([b, t]) => d[LE[t]](b, true));
  for (let k = 0; k < nv; k++) for (let c = 0; c < nA; c++) { if (c < 3) { P[k * 3 + c] = ((v[k * 7 + c] | 0) - (v[c] | 0)) / 1024; A[k * nA + c] = d.getInt8(k * 28 + 12 + c) / 127; } else { const [b, t, m] = alem[c - 3]; A[k * nA + c] = (d[LE[t]](k * 28 + b, true) - zero[c - 3]) * m; } }
  const [R] = Simplifica.simplifyWithAttributes(I, P, 3, A, nA, [.05, .05, .05, ...alem.map(() => 1)], null, 0, erro, ['LockBorder', 'ErrorAbsolute']);
  const novo = new Map(), f = new Uint32Array(R.length), l = []; for (let k = 0; k < R.length; k++) { let n = novo.get(R[k]); if (n === undefined) { novo.set(R[k], n = novo.size); l.push(...v.subarray(R[k] * 7, R[k] * 7 + 7)); } f[k] = n; }
  return [Uint32Array.from(l), f];
}
