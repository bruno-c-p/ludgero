// Volume da copa. As folhas viram um mapa grosso de densidade; em cada casa dele, 26 direções dizem quanto céu chega ali. Disso saem duas coisas para cada canto de cartão:
// a normal, que aponta para onde a copa está mais aberta (cada tufo ganha lado claro e lado escuro, e o cartão deixa de ser uma placa), e a claridade, que cai para dentro da copa.
// Os três níveis de uma árvore leem o mesmo mapa, então a luz não muda quando a versão troca com a distância.
import { toque } from './efeitos.js';
const DIR = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (x || y || z) { const l = Math.hypot(x, y, z); DIR.push([x, y, z, l, [0, .8, 1, 1.1][Math.round(l * l)]]); } // o peso acerta o tanto de céu de cada direção
// P: x, y, z e área de folha, em sequência. abate: quanto a folha tapa; fino 0: planta pequena, mapa mais grosso. Devolve ve(x, y, z, o): o = normal (3) e claridade de 0 a 1
export function campo(P, abate = 1, fino = 1) {
  const n = P.length / 4, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; if (!n) return null; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const v = P[i * 4 + k]; if (v < a[k]) a[k] = v; if (v > b[k]) b[k] = v; }
  const h = Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2], .05) / (toque || fino < 1 ? 11 : 17), T = [0, 1, 2].map(k => Math.ceil((b[k] - a[k]) / h) + 4), [X, Y, Z] = T, O = a.map(v => v - 1.5 * h), M = X * Y * Z, D = new Float32Array(M), at = (x, y, z) => (z * Y + y) * X + x;
  for (let i = 0; i < n; i++) { const u = (P[i * 4] - O[0]) / h, v = (P[i * 4 + 1] - O[1]) / h, w = (P[i * 4 + 2] - O[2]) / h, x = Math.floor(u), y = Math.floor(v), z = Math.floor(w), f = u - x, g = v - y, e = w - z, A = P[i * 4 + 3] * abate / (h * h); for (let q = 0; q < 8; q++) D[at(x + (q & 1), y + (q >> 1 & 1), z + (q >> 2))] += A * (q & 1 ? f : 1 - f) * (q & 2 ? g : 1 - g) * (q & 4 ? e : 1 - e); }
  const N = new Float32Array(M * 4), S = new Float32Array(M); let W = 0;
  for (const [dx, dy, dz, l, p] of DIR) { // a soma ao longo da direção sai da casa vizinha, de fora para dentro. A casca de fora do mapa é sempre vazia
    const ceu = p * Math.max(0, .45 + dy / l), v = at(dx, dy, dz), ux = dx / l * p, uy = dy / l * p, uz = dz / l * p, ix = dx > 0 ? -1 : 1; W += ceu;
    for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1, c = at(dx > 0 ? X - 2 : 1, dy > 0 ? Y - 1 - j : j, dz > 0 ? Z - 1 - k : k); i < X - 1; i++, c += ix) { const t = S[c] = S[c + v] + D[c + v] * l, e = t > 9 ? 0 : t > 0 ? Math.exp(-t * .8) : 1, f = e * (1 - .2 * Math.min(1, t)), q = c * 4; N[q] += ux * f; N[q + 1] += uy * f; N[q + 2] += uz * f; N[q + 3] += e * ceu; }
  }
  const lim = (v, m) => v < 1 ? 1 : v > m ? m : v; let topo = 1;
  const ve = (px, py, pz, o) => { const u = lim((px - O[0]) / h, X - 2.001), v = lim((py - O[1]) / h, Y - 2.001), w = lim((pz - O[2]) / h, Z - 2.001), x = Math.floor(u), y = Math.floor(v), z = Math.floor(w), f = u - x, g = v - y, e = w - z; o[0] = o[1] = o[2] = o[3] = 0; for (let q = 0; q < 8; q++) { const k = (q & 1 ? f : 1 - f) * (q & 2 ? g : 1 - g) * (q & 4 ? e : 1 - e), c = at(x + (q & 1), y + (q >> 1 & 1), z + (q >> 2)) * 4; o[0] += N[c] * k; o[1] += N[c + 1] * k; o[2] += N[c + 2] * k; o[3] += N[c + 3] * k; } const l = Math.hypot(o[0], o[1], o[2]) || 1; o[0] /= l; o[1] /= l; o[2] /= l; o[3] = Math.min(1, o[3] / W / topo); return o; };
  { const L = [], o = [0, 0, 0, 0], s = Math.max(1, n / 600 | 0); for (let i = 0; i < n; i += s) L.push(ve(P[i * 4], P[i * 4 + 1], P[i * 4 + 2], o)[3]); L.sort((a, b) => a - b); topo = L[L.length * .97 | 0] || 1; }
  return ve;
}
// para árvore pronta (GLB): areas tira os pontos dos triângulos de folha, de i0 em diante; assenta escreve a normal e a claridade. guarda = quanto da normal original fica
const S4 = [0, 0, 0, 0];
export function areas(g, i0, f = 1) { const p = g.attributes.position.array, ix = g.index.array, P = []; for (let i = 0; i + 2 < ix.length; i += 6) { /* um triângulo sim, outro não: o mapa é grosso */ const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3; if (ix[i] < i0) continue; const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; P.push((p[a] + p[b] + p[c]) / 3, (p[a + 1] + p[b + 1] + p[c + 1]) / 3, (p[a + 2] + p[b + 2] + p[c + 2]) / 3, .5 * f * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx)); } return P; }
export function assenta(g, i0, ve, guarda = .2) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, c = g.attributes.aV.array; for (let i = i0, t = p.length / 3; i < t; i++) { const o = ve(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], S4), k = i * 3, m = Math.hypot(n[k], n[k + 1], n[k + 2]) || 1, x = o[0] + n[k] / m * guarda, y = o[1] + n[k + 1] / m * guarda, z = o[2] + n[k + 2] / m * guarda, l = Math.hypot(x, y, z) || 1; n[k] = x / l; n[k + 1] = y / l; n[k + 2] = z / l; c[i * 4] = 255 * o[3] * (.6 + .4 * c[i * 4] / 255); }
}
