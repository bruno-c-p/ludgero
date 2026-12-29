import { gzipSync } from 'node:zlib'; import { MeshoptSimplifier as Simplifier } from '../simplificador.mjs';
export const WINDOW = 32;
export function packFloor(v, I, widths) {
  const nv = v.length / 7, nt = I.length / 3, planes = [], addPlane = (n, f, w) => { const b = Buffer.alloc(n * w); for (let k = 0; k < n; k++) for (let q = 0, x = f(k); q < w; q++) b[k + q * n] = x >>> 8 * q & 255; planes.push(b); };
  const from = new Int32Array(nv * 3), H = new Uint32Array(nt * 3); let top = 0;
  for (let t = 0; t < nt; t++) for (let e = 0; e < 3; e++) { const a = I[t * 3 + e]; H[t * 3 + e] = top - a; if (a > top) throw Error('vertex out of order'); if (a < top) continue; top++;
    const b = I[t * 3 + (e + 1) % 3], c = I[t * 3 + (e + 2) % 3]; let p = [a - 1, a - 1, a - 1];
    if (b < a && c < a) { p = [b, b, b]; for (let u = t - 1; u >= 0 && u >= t - WINDOW; u--) { const T = [I[u * 3], I[u * 3 + 1], I[u * 3 + 2]], o = T.findIndex(x => x !== b && x !== c); if (o >= 0 && T.includes(b) && T.includes(c)) { p = [b, c, T[o]]; break; } } } else if (b < a) p = [b, b, b]; else if (c < a) p = [c, c, c];
    from.set(p, a * 3); }
  if (top !== nv) throw Error('vertex without a triangle');
  addPlane(nt * 3, k => H[k], 4);
  for (let c = 0; c < 7; c++) { const w = widths[c]; if (!w) { for (let k = 0; k < nv; k++) if (v[k * 7 + c]) throw Error('column is not zero'); continue; }
    for (let s = 0; s < 32; s += w * 8) { const shift = 32 - w * 8, valueAt = k => (k < 0 ? 0 : v[k * 7 + c] >>> s); addPlane(nv, k => { const e = (valueAt(k) - valueAt(from[k * 3]) - valueAt(from[k * 3 + 1]) + valueAt(from[k * 3 + 2])) << shift >> shift; return (e << 1 ^ e >> 31) >>> 0; }, w); } }
  return gzipSync(Buffer.concat(planes), { level: 9 });
}
const MAX_ERROR = .015, READ = { INT: 'getInt32', SHORT: 'getInt16', BYTE: 'getInt8', UBYTE: 'getUint8' };
export async function simplifyFloor(v, I, extra, maxError = MAX_ERROR) {
  await Simplifier.ready; const nv = v.length / 7, d = new DataView(v.buffer, v.byteOffset, v.byteLength), nA = 3 + extra.length, P = new Float32Array(nv * 3), A = new Float32Array(nv * nA), zero = extra.map(([b, t]) => d[READ[t]](b, true));
  for (let k = 0; k < nv; k++) for (let c = 0; c < nA; c++) { if (c < 3) { P[k * 3 + c] = ((v[k * 7 + c] | 0) - (v[c] | 0)) / 1024; A[k * nA + c] = d.getInt8(k * 28 + 12 + c) / 127; } else { const [b, t, m] = extra[c - 3]; A[k * nA + c] = (d[READ[t]](k * 28 + b, true) - zero[c - 3]) * m; } }
  const [R] = Simplifier.simplifyWithAttributes(I, P, 3, A, nA, [.05, .05, .05, ...extra.map(() => 1)], null, 0, maxError, ['LockBorder', 'ErrorAbsolute']);
  const renumber = new Map(), f = new Uint32Array(R.length), l = []; for (let k = 0; k < R.length; k++) { let n = renumber.get(R[k]); if (n === undefined) { renumber.set(R[k], n = renumber.size); l.push(...v.subarray(R[k] * 7, R[k] * 7 + 7)); } f[k] = n; }
  return [Uint32Array.from(l), f];
}
