// Vulto: carroceria de caixa com as medidas da ficha, na cor certa e com as rodas no lugar. Fica na cena enquanto o modelo de verdade não chega.
import { THREE } from '../core.js';
const PRETO = [38, 40, 44, 255], VIDRO = [15, 22, 24, 255], TINTA = [255, 255, 255, 255];
function malha(f) { // f(quad): quad(a, b, c, d, cor, tipo, rugosidade)
  const P = [], N = [], C = [], A = [], I = []; f((a, b, c, d, cor, tipo = 0, r = .6) => { const u = b.map((x, i) => x - a[i]), v = d.map((x, i) => x - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, k = P.length / 3; for (const p of [a, b, c, d]) { P.push(...p); N.push(n[0] / l, n[1] / l, n[2] / l); C.push(...cor); A.push(r * 255, 0, tipo === 1 ? 255 : 0, tipo); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aCor', new THREE.BufferAttribute(new Uint8Array(C), 4, true)); g.setAttribute('aP', new THREE.BufferAttribute(new Uint8Array(A), 4, true)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
// tronco de pirâmide entre dois retângulos [meia largura, trás, frente] nas alturas y0 e y1
const tronco = (q, [w0, a0, b0], y0, [w1, a1, b1], y1, lado, topo, tipoL, tipoT) => { const p = (w, y, z) => [w, y, z], r = tipoL === 1 ? .42 : .1;
  q(p(w0, y0, b0), p(w0, y0, a0), p(w1, y1, a1), p(w1, y1, b1), lado, tipoL, r); q(p(-w0, y0, a0), p(-w0, y0, b0), p(-w1, y1, b1), p(-w1, y1, a1), lado, tipoL, r); q(p(-w0, y0, b0), p(w0, y0, b0), p(w1, y1, b1), p(-w1, y1, b1), lado, tipoL, r); q(p(w0, y0, a0), p(-w0, y0, a0), p(-w1, y1, a1), p(w1, y1, a1), lado, tipoL, r); q(p(-w1, y1, b1), p(w1, y1, b1), p(w1, y1, a1), p(-w1, y1, a1), topo, tipoT, .42); };
const pneu = (q, r, w, X = 0, Y = 0, Z = 0, n = 14) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI, p = (x, t, R = r) => [X + x, Y + Math.sin(t) * R, Z + Math.cos(t) * R], h = w / 2; q(p(-h, a), p(h, a), p(h, b), p(-h, b), PRETO, 6, .9); for (const s of [1, -1]) q(p(s * h, s > 0 ? b : a, 0), p(s * h, s > 0 ? b : a), p(s * h, s > 0 ? a : b), p(s * h, s > 0 ? a : b, 0), PRETO, 6, .9); } };
const nada = () => malha(() => { });
// as mesmas peças que o .bin traz; peça que o vulto não conhece sai vazia (veja index.js)
export function vulto(S, moto) {
  const h = S.L / 2, cintura = S.y0 + (S.h - S.y0) * .56, corpo = q => { if (moto) { tronco(q, [.13, -h * .75, h * .45], S.y0 + .2, [.10, -h * .8, h * .35], S.h * .75, TINTA, PRETO, 1, 0); return; } const m = S.y0 + (cintura - S.y0) * .72; tronco(q, [S.w * .94, -h * .96, h * .96], S.y0, [S.w, -h, h], m, TINTA, TINTA, 1, 1); tronco(q, [S.w, -h, h], m, [S.w * .93, Math.max(-h * .93, S.gl[0] - .25), S.gl[1] + .1], cintura, TINTA, TINTA, 1, 1); tronco(q, [S.w * .92, S.gl[0], S.gl[1]], cintura, [S.w * .74, S.sg[0], S.sg[1]], S.h, VIDRO, TINTA, 0, 1); };
  const zt = S.zf - S.wb, [xd, xt] = moto ? [0, 0] : S.eixo, onde = moto ? [[0, S.zf], [0, zt]] : [[xd, S.zf], [-xd, S.zf], [xt, zt], [-xt, zt]], c = malha(corpo), i = malha(q => { corpo(q); for (const [x, z] of onde) pneu(q, S.r, S.tw, x, S.r, z, 10); }), r = malha(q => pneu(q, S.r, S.tw));
  return { corpo0: c, corpo1: c.clone(), roda0: r, roda0t: r.clone(), roda1: r.clone(), vidro0: nada(), vidro1: nada(), vidro2: nada(), inteiro1: i, inteiro2: i.clone() };
}
export const vazia = nada;
