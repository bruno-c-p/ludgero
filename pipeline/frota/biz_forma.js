// Biz 125 (geração 2018 a 2024): medidas e ferramentas de forma. Os contornos foram tirados a olho de fotos de perfil, frente e trás: cada ponto é [px, py, x], com x = distância do meio da moto.
import * as g from './geo.js'; import { comFoto } from './xre_forma.js'; const { add, sub, dot, norm } = g;
// Origem no chão, no meio dos eixos. Entre-eixos 1,264 m; pneus 60/100-17 na frente e 80/100-14 atrás.
export const RF = .276, RT = .258, ZF = .632, ZT = -.632, RK = .463, PV = [.829, .305]; // RK: caster; PV: ponto do eixo de direção [y, z]
const E = 652, D = 3; // pixels por metro no plano do meio; distância da câmera
export const Q = (px, py, x = 0) => { const k = 1 + x / D; px = 959 + (px - 959) / k; py = 450 + (py - 450) / k; return [(903.3 + (px - 568) * .00707 - py) / E, (px - 980) / E]; };
export const { P, gaiola, painel } = comFoto(Q);
export const zy = (px, py, x = 0) => { const [y, z] = Q(px, py, x); return [z, y]; };

// folha lisa por linhas de pontos do meio para a beirada: S(u, v), u corre pelas linhas e v do meio (0) à beirada (1). ref: ponto do lado de dentro
export function folha(linhas, nu, nv, ref, { meio = 1, mais } = {}) {
  const L = linhas.map(l => l.map(p => P(...p))), M = L[0].length, nos = L.map((_, i) => i), col = L[0].map((_, j) => g.spline(nos, L.map(l => l[j])));
  const S = (u, v) => {
    const p = col.map(c => c(g.clamp(u, -.02, 1.02) * (L.length - 1))), q = meio ? [...p.slice(1).reverse().map(a => [-a[0], a[1], a[2]]), ...p] : p;
    const r = g.spline(q.map((_, j) => j), q)((meio ? M - 1 : 0) + v * (M - 1)); return mais ? mais(r) : r;
  };
  return comLado(S, nu, nv, ref);
}
// escolhe o lado da normal: para fora de ref (um ponto, ou uma função do ponto)
export function comLado(S, nu, nv, ref) { let t = 0; for (const u of [.2, .5, .8]) for (const v of [.2, .5, .8]) { const p = S(u, v), r = typeof ref === 'function' ? ref(p) : ref; t += Math.sign(dot(g.normalDe(S, u, v), sub(p, r))); } const sg = t < 0 ? -1 : 1; return { S, sg, m: g.grade(S, nu, nv, sg) }; }
// corpo oco por anéis fechados de um lado ao outro da moto: cada estação é [x, contorno na foto]; as do lado direito são espelho
export function aneis(est, nu, nv) {
  const E1 = est.map(([x, c]) => [x, c.map(([a, b]) => P(a, b, x))]), T = [...E1.slice(1).reverse().map(([x, c]) => [-x, c.map(p => [-p[0], p[1], p[2]])]), ...E1], xs = T.map(t => t[0]), n = T[0][1].length;
  const col = Array.from({ length: n }, (_, j) => g.spline(xs, T.map(t => t[1][j]))), X = xs.at(-1);
  const S = (u, v) => { const x = (u * 2 - 1) * X, q = []; for (let j = -3; j < n + 4; j++) q.push(col[(j + 2 * n) % n](x)); return g.spline(q.map((_, j) => j - 3), q)((v - Math.floor(v)) * n); };
  const c = E1[0][1].reduce((a, p) => add(a, p, 1 / n), [0, 0, 0]); return comLado(S, nu, nv, p => [p[0], c[1], c[2]]);
}
// corta a folha pelo contorno [px, py] visto de lado; dentro = 1 guarda o miolo
export const contorno = (pts, xs, m = 2, ang = 45) => g.poli(g.macia(pts.map(([a, b, x]) => { const [y, z] = Q(a, b, x ?? xs); return [z, y]; }), m, ang));
// distância a uma linha curva [px, py, x]: serve para vincos
export const linha = pts => { const c = g.curva(pts.map(p => zy(...p))), L = Array.from({ length: 33 }, (_, i) => c(i / 32)); return (z, y) => { let d = 1e9; for (let i = 0; i < L.length - 1; i++) { const [a, b] = [L[i], L[i + 1]], ex = b[0] - a[0], ey = b[1] - a[1], t = g.clamp(((z - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey)); d = Math.min(d, Math.hypot(a[0] + ex * t - z, a[1] + ey * t - y)); } return d; }; };
// chapa lisa: a placa fina (thin plate) que passa por todos os pontos [px, py, x], sem as facetas da gaiola
export function lisa(pts, rig = 1e-5) {
  const p = pts.map(([a, b, x]) => [...zy(a, b, x), x]), n = p.length, U = d => d < 1e-12 ? 0 : d * Math.log(d), A = Array.from({ length: n + 3 }, () => new Array(n + 4).fill(0));
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] = U((p[i][0] - p[j][0]) ** 2 + (p[i][1] - p[j][1]) ** 2) + (i === j ? rig : 0); [1, p[i][0], p[i][1]].forEach((v, k) => { A[i][n + k] = v; A[n + k][i] = v; }); A[i][n + 3] = p[i][2]; }
  for (let c = 0; c < n + 3; c++) { let m = c; for (let r = c; r < n + 3; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]]; for (let r = 0; r < n + 3; r++) if (r !== c) { const f = A[r][c] / A[c][c]; if (f) for (let k = c; k < n + 4; k++) A[r][k] -= f * A[c][k]; } }
  const w = A.map((l, i) => l[n + 3] / l[i]); return (z, y) => { let s = w[n] + w[n + 1] * z + w[n + 2] * y; for (let i = 0; i < n; i++) s += w[i] * U((z - p[i][0]) ** 2 + (y - p[i][1]) ** 2); return s; };
}
// chapa sem ondas: a cúbica de z e y que passa mais perto dos pontos (mínimos quadrados). Para lateral grande, em que 2 mm de barriga já entortam o reflexo
export function cubica(pts) {
  const p = pts.map(([a, b, x]) => [...zy(a, b, x), x]), e = [], z0 = p.reduce((s, q) => s + q[0], 0) / p.length, y0 = p.reduce((s, q) => s + q[1], 0) / p.length; for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - i; j++) e.push([i, j]);
  const f = (z, y) => e.map(([i, j]) => ((z - z0) * 3) ** i * ((y - y0) * 6) ** j), n = e.length, L = p.map(q => f(q[0], q[1])), A = e.map((_, i) => [...e.map((_, j) => L.reduce((s, l) => s + l[i] * l[j], i === j ? 1e-6 : 0)), L.reduce((s, l, k) => s + l[i] * p[k][2], 0)]);
  for (let c = 0; c < n; c++) for (let r = 0; r < n; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let m = c; m <= n; m++) A[r][m] -= k * A[c][m]; }
  const w = A.map((l, i) => l[n] / l[i]); return (z, y) => f(z, y).reduce((s, v, i) => s + v * w[i], 0);
}
