// Tabela dos materiais das construções: uma linha por combinação dos quatro números de aP, dividida por toda a cidade. No vértice vai um número só, -(linha + 1), no lugar dos quatro.
// buildings.js lê a linha no programa. Quadra apertada (quadra_w.js) traz também a posição na textura em 16 bits; com LONGA somado, ela veio em metros e fica como está.
import { THREE } from './core.js'; import { W } from './world.js';
const PALW = 128, PALH = 256, LINHA = new Map(), PAL = new Float32Array(PALW * PALH * 4); W.paleta = new THREE.DataTexture(PAL, PALW, PALH, THREE.RGBAFormat, THREE.FloatType); W.paleta.needsUpdate = true;
export const LONGA = 65536;
export function linhas(t) { // número de cada linha de t na tabela da cidade; null se a tabela encheu
  const o = new Float32Array(t.length / 4); let nova = 0; for (let i = 0, j = 0; j < t.length; i++, j += 4) { const c = t[j] + ' ' + t[j + 1] + ' ' + t[j + 2] + ' ' + t[j + 3]; let k = LINHA.get(c); if (k === undefined) { if ((k = LINHA.size) >= PALW * PALH) return null; LINHA.set(c, k); PAL.set(t.subarray(j, j + 4), k * 4); nova = 1; } o[i] = -1 - k; }
  if (nova) W.paleta.needsUpdate = true; return o;
}
// os quatro números de volta, para quem lê a malha no processador
export const abreLinhas = a => { const o = new Float32Array(a.length * 4); for (let i = 0; i < a.length; i++) { const k = (-1 - a[i]) % LONGA * 4; o.set(PAL.subarray(k, k + 4), i * 4); } return o; };
// troca aP de quatro números por um; null se a tabela encheu
export function encurta(a) {
  const n = a.length / 4, K = new Map(), t = [], I = new Uint16Array(n); let x = NaN, y, z, w, k = 0;
  for (let i = 0, j = 0; i < n; i++, j += 4) if (a[j] !== x || a[j + 1] !== y || a[j + 2] !== z || a[j + 3] !== w) { x = a[j]; y = a[j + 1]; z = a[j + 2]; w = a[j + 3]; const c = x + ' ' + y + ' ' + z + ' ' + w; k = K.get(c); if (k === undefined) { if (K.size > 65534) return null; K.set(c, k = K.size); t.push(x, y, z, w); } I[i] = k; } else I[i] = k;
  const l = linhas(new Float32Array(t)); return l && Float32Array.from(I, k => l[k] - LONGA);
}
