// Cena enxuta: o three visita cada objeto da cena várias vezes por quadro (matrizes, vista e uma vez por cascata de sombra), mesmo o que não se desenha.
// Aqui ficam os ossos das pessoas, que não são mais objetos da cena, e as matrizes dos veículos, que pulam peça escondida e carro parado.
import { THREE } from './core.js';

// ---------- esqueleto ----------
// Ossos em números soltos, no espaço da pessoa. Só faz a conta quando a pose mudou e a pessoa aparece em algum desenho.
export class Esqueleto extends THREE.Skeleton {
  // pai: pai de cada osso (sempre antes do filho); T: posição de cada osso no pai; inv: inversas da pose de repouso
  constructor(pai, T, inv) { super([], []); this.pai = pai; this.T = T; this.n = pai.length; this.inv = inv.plano ||= Float64Array.from(inv.flatMap(m => m.elements)); this.boneMatrices = new Float32Array(this.n * 16); this.M = new Float64Array(this.n * 12); this.anc = []; this.q = this.r = null; this.sujo = 0; }
  pose(q, r) { if (!q) return; this.q = q; this.r = r; this.sujo = 1; if (this.anc.length) this.update(); } // q: giro de cada osso; r: posição do quadril
  // objeto preso num osso (chapéu, óculos, arma): fixo é a matriz dele no osso
  prende(o, i, fixo) { o.matrixAutoUpdate = false; this.anc.push([o, i, fixo]); if (this.q) { this.sujo = 1; this.update(); } }
  computeBoneTexture() { const L = Math.ceil(Math.sqrt(this.n * 4) / 4) * 4, B = new Float32Array(L * L * 4), t = new THREE.DataTexture(B, L, L, THREE.RGBAFormat, THREE.FloatType); B.set(this.boneMatrices); t.needsUpdate = true; this.boneMatrices = B; this.boneTexture = t; return this; }
  update() {
    if (!this.sujo) return; this.sujo = 0; const { pai, T, inv, M, n, q, r, boneMatrices: B } = this;
    for (let i = 0; i < n; i++) {
      const a = i * 4, x = q[a], y = q[a + 1], z = q[a + 2], w = q[a + 3], x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2;
      const c0 = 1 - yy - zz, c1 = xy + wz, c2 = xz - wy, c3 = xy - wz, c4 = 1 - xx - zz, c5 = yz + wx, c6 = xz + wy, c7 = yz - wx, c8 = 1 - xx - yy, p = pai[i], o = i * 12; // colunas do giro
      if (p < 0) { M[o] = c0; M[o + 1] = c1; M[o + 2] = c2; M[o + 3] = c3; M[o + 4] = c4; M[o + 5] = c5; M[o + 6] = c6; M[o + 7] = c7; M[o + 8] = c8; M[o + 9] = r[0]; M[o + 10] = r[1]; M[o + 11] = r[2]; }
      else {
        const k = p * 12, X = T[i * 3], Y = T[i * 3 + 1], Z = T[i * 3 + 2], m0 = M[k], m1 = M[k + 1], m2 = M[k + 2], m3 = M[k + 3], m4 = M[k + 4], m5 = M[k + 5], m6 = M[k + 6], m7 = M[k + 7], m8 = M[k + 8];
        M[o] = m0 * c0 + m3 * c1 + m6 * c2; M[o + 1] = m1 * c0 + m4 * c1 + m7 * c2; M[o + 2] = m2 * c0 + m5 * c1 + m8 * c2; M[o + 3] = m0 * c3 + m3 * c4 + m6 * c5; M[o + 4] = m1 * c3 + m4 * c4 + m7 * c5; M[o + 5] = m2 * c3 + m5 * c4 + m8 * c5;
        M[o + 6] = m0 * c6 + m3 * c7 + m6 * c8; M[o + 7] = m1 * c6 + m4 * c7 + m7 * c8; M[o + 8] = m2 * c6 + m5 * c7 + m8 * c8; M[o + 9] = m0 * X + m3 * Y + m6 * Z + M[k + 9]; M[o + 10] = m1 * X + m4 * Y + m7 * Z + M[k + 10]; M[o + 11] = m2 * X + m5 * Y + m8 * Z + M[k + 11];
      }
      const e = i * 16, m0 = M[o], m1 = M[o + 1], m2 = M[o + 2], m3 = M[o + 3], m4 = M[o + 4], m5 = M[o + 5], m6 = M[o + 6], m7 = M[o + 7], m8 = M[o + 8]; // vezes a inversa do repouso
      for (let c = e; c < e + 16; c += 4) { const X = inv[c], Y = inv[c + 1], Z = inv[c + 2]; B[c] = m0 * X + m3 * Y + m6 * Z; B[c + 1] = m1 * X + m4 * Y + m7 * Z; B[c + 2] = m2 * X + m5 * Y + m8 * Z; }
      B[e + 12] += M[o + 9]; B[e + 13] += M[o + 10]; B[e + 14] += M[o + 11]; B[e + 15] = 1;
    }
    for (const [o, i, fixo] of this.anc) { const k = i * 12; MT.set(M[k], M[k + 3], M[k + 6], M[k + 9], M[k + 1], M[k + 4], M[k + 7], M[k + 10], M[k + 2], M[k + 5], M[k + 8], M[k + 11], 0, 0, 0, 1); o.matrix.multiplyMatrices(MT, fixo); o.matrixWorldNeedsUpdate = true; }
    if (this.boneTexture) this.boneTexture.needsUpdate = true;
  }
}
const MT = new THREE.Matrix4();

// ---------- veículos ----------
// Um carro tem 39 peças e mostra umas 6. As matrizes das escondidas esperam: são refeitas no instante em que a peça aparece.
function poupa(força) {
  if (this.matrixAutoUpdate) this.updateMatrix(); if (this.matrixWorldNeedsUpdate || força) { this.parent ? this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix) : this.matrixWorld.copy(this.matrix); this.matrixWorldNeedsUpdate = false; força = true; }
  const F = this.children; for (let i = 0; i < F.length; i++) { const c = F[i]; if (!c.visible) c.velha = 1; else if (c.velha) { c.velha = 0; c.updateMatrixWorld(true); } else c.updateMatrixWorld(força); }
}
function nivel(cam) { this.troca(cam); const L = this.levels; for (let i = 0; i < L.length; i++) { const o = L[i].object; if (o.visible && o.velha) { o.velha = 0; o.updateMatrixWorld(true); } } }
// g: grupo do veículo; parado(): verdade enquanto nada nele se mexe. Quem mexer nas peças fora de Veh.place marca g.mexeu = 1
export function enxuga(g, parado) {
  g.traverse(o => { o.updateMatrixWorld = poupa; if (o.isLOD) { o.troca = o.update; o.update = nivel; } });
  g.mexeu = 1; if (parado) g.updateMatrixWorld = function (força) { if (!força && !this.mexeu && parado()) return; this.mexeu = 0; poupa.call(this, força); };
}
