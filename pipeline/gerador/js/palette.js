import { THREE } from './core.js'; import { W } from './world.js';
const PALW = 128, PALH = 256, LINE = new Map(), PAL = new Float32Array(PALW * PALH * 4); W.paleta = new THREE.DataTexture(PAL, PALW, PALH, THREE.RGBAFormat, THREE.FloatType); W.paleta.needsUpdate = true;
export const LONG_ROW = 65536;
export function toRows(t) {
  const o = new Float32Array(t.length / 4); let fresh = 0; for (let i = 0, j = 0; j < t.length; i++, j += 4) { const c = t[j] + ' ' + t[j + 1] + ' ' + t[j + 2] + ' ' + t[j + 3]; let k = LINE.get(c); if (k === undefined) { if ((k = LINE.size) >= PALW * PALH) return null; LINE.set(c, k); PAL.set(t.subarray(j, j + 4), k * 4); fresh = 1; } o[i] = -1 - k; }
  if (fresh) W.paleta.needsUpdate = true; return o;
}
export const fromRows = a => { const o = new Float32Array(a.length * 4); for (let i = 0; i < a.length; i++) { const k = (-1 - a[i]) % LONG_ROW * 4; o.set(PAL.subarray(k, k + 4), i * 4); } return o; };
export function shorten(a) {
  const n = a.length / 4, K = new Map(), t = [], I = new Uint16Array(n); let x = NaN, y, z, w, k = 0;
  for (let i = 0, j = 0; i < n; i++, j += 4) if (a[j] !== x || a[j + 1] !== y || a[j + 2] !== z || a[j + 3] !== w) { x = a[j]; y = a[j + 1]; z = a[j + 2]; w = a[j + 3]; const c = x + ' ' + y + ' ' + z + ' ' + w; k = K.get(c); if (k === undefined) { if (K.size > 65534) return null; K.set(c, k = K.size); t.push(x, y, z, w); } I[i] = k; } else I[i] = k;
  const l = toRows(new Float32Array(t)); return l && Float32Array.from(I, k => l[k] - LONG_ROW);
}
