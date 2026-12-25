// Tempo: o que a junção de quadros (post.js) precisa saber de um quadro para o outro: a fração de ponto que a câmera desloca, onde ela estava e onde estavam
// os corpos que se movem. Carro e pessoa valem como uma caixa que anda inteira; perna e roda por dentro dela o próprio passe corrige.
import { THREE, U } from './core.js'; import { G } from './veh.js';
export const NC = 12; // caixas por quadro: as dos corpos mais perto que se moveram
const PASSO = 32, halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = i / b | 0; } return r; }, SEQ = Array.from({ length: PASSO }, (_, i) => [halton(i + 1, 2) - .5, halton(i + 1, 3) - .5]);
const M = new THREE.Matrix4(), I = new THREE.Matrix4(), V = new THREE.Vector3(), lista = [];
export class Tempo {
  constructor() { this.i = 0; this.j = new THREE.Vector2(); this.pv = new THREE.Matrix4(); this.ant = new THREE.Matrix4(); this.cx = Array.from({ length: NC }, () => new THREE.Matrix4()); this.ca = Array.from({ length: NC }, () => new THREE.Matrix4()); this.ce = Array.from({ length: NC }, () => new THREE.Vector4()); this.vista = this.corpo = 0; this.n = 0; this.novo = true; this.P = new THREE.Matrix4(); this.PI = new THREE.Matrix4(); this.e = new THREE.Vector3(1e9); this.onde = new WeakMap(); this.f = 0; }
  corta() { this.e.set(1e9, 0, 0); }
  // desloca a projeção e liga nos materiais o que muda com a cena pequena: textura mais nítida e sorteio diferente por quadro
  antes(cam, w, h, W) {
    this.P.copy(cam.projectionMatrix); this.PI.copy(cam.projectionMatrixInverse); this.novo = cam.position.distanceToSquared(this.e) > 36; this.ant.copy(this.novo ? this.P : this.pv); if (!this.novo) this.ant.multiply(cam.matrixWorld);
    { let d = 0; const a = this.ant.elements, b = this.P.elements; for (let i = 0; i < 16; i++) d = Math.max(d, Math.abs(a[i] - b[i])); this.andou = !this.novo && d > 5e-4; this.vista = this.andou ? this.rastro(a) : 0; } this.corpos(cam); const [x, y] = SEQ[this.i = (this.i + 1) % PASSO], e = cam.projectionMatrix.elements; this.j.set(x / w, y / h); e[8] -= x / w * 2; e[9] -= y / h * 2; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    U.uSor.value = this.i + 1; U.uLs.value = w / W * .75; U.uLb.value = Math.log2(U.uLs.value);
  }
  // o maior deslocamento, em alturas de tela, que o movimento da câmera dá a um ponto a 2 m ou no horizonte, nos cantos e no meio
  rastro(a) {
    const p = this.PI.elements, q = this.P.elements, r = q[5] / q[0]; let m = 0; // r: largura sobre altura
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [2, 2000]) {
      const X = (x * p[0] + p[12]) * z, Y = (y * p[5] + p[13]) * z, w = a[3] * X + a[7] * Y - a[11] * z + a[15]; if (w < .05) return 9;
      m = Math.max(m, Math.hypot(((a[0] * X + a[4] * Y - a[8] * z + a[12]) / w - x) * r, (a[1] * X + a[5] * Y - a[9] * z + a[13]) / w - y) / 2);
    }
    return m;
  }
  acena() { U.uSor.value = 0; U.uLs.value = 1; U.uLb.value = 0; } // espelho e reflexo não juntam quadros
  depois(cam) { cam.projectionMatrix.copy(this.P); cam.projectionMatrixInverse.copy(this.PI); this.pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.e.copy(cam.position); }
  corpos(cam) {
    const f = ++this.f; lista.length = this.n = 0; const e = cam.position, ve = (o, hx, y0, y1, hz) => {
      if (!o || !o.visible && !o.parent) return; const m = o.matrixWorld.elements, d = (m[12] - e.x) ** 2 + (m[13] - e.y) ** 2 + (m[14] - e.z) ** 2; if (d > 8100) return; let a = this.onde.get(o); if (!a) this.onde.set(o, a = { m: o.matrixWorld.clone(), f }); else if (a.f === f - 1) { let x = 0; for (let i = 0; i < 16; i++) x = Math.max(x, Math.abs(m[i] - a.m.elements[i])); if (x > 2e-4 && !this.novo) { lista.push([d, a, o, hx, y0, y1, hz, a.m.clone()]); } }
      a.m.copy(o.matrixWorld); a.f = f; };
    for (const v of G.cars) { v.m.g.updateWorldMatrix(true, false); v.m.body.updateWorldMatrix(false, false); ve(v.m.body, v.hx + .12, .10, (v.h || 1.6) + (v.moto || v.bici ? .9 : .15), v.hz + .12); } for (const p of [G.P, ...G.peds]) { const o = p?.h?.g; if (!o || p.car && !p.bike) continue; o.updateWorldMatrix(true, false); ve(o, .5, .03, 2, .5); }
    this.corpo = 0; lista.sort((a, b) => a[0] - b[0]); for (const [, , o, hx, y0, y1, hz, a] of lista) {
      if (this.n >= NC) break; const i = this.n++; I.copy(o.matrixWorld).invert().multiply(cam.matrixWorld); // da câmera para dentro do corpo
      V.set(0, (y0 + y1) / 2, 0).applyMatrix4(o.matrixWorld); { const k = o.matrixWorld.elements, s = (Math.hypot(k[12] - a.elements[12], k[13] - a.elements[13], k[14] - a.elements[14]) + Math.hypot(k[8] - a.elements[8], k[10] - a.elements[10]) * hz) / Math.max(1, V.distanceTo(e) - hz); this.corpo = Math.max(this.corpo, s * this.P.elements[5] / 2); } V.applyMatrix4(cam.matrixWorldInverse); this.ce[i].set(V.x, V.y, V.z, hx * hx + hz * hz + ((y1 - y0) / 2) ** 2 + .1);
      this.cx[i].makeScale(1 / hx, 2 / (y1 - y0), 1 / hz).multiply(M.makeTranslation(0, -(y0 + y1) / 2, 0)).multiply(I); this.ca[i].multiplyMatrices(this.pv, a).multiply(I);
    }
  }
}
