// Fusca: as superfícies. Medidas reais: 4,07 x 1,54 x 1,50 m, entre-eixos 2,40 m, pneu 5.60-15.
import { add, mix, mix3, spline, len, sub, dot, norm, clamp, normalDe, suave } from './geo.js';
export const EIXO = { zd: 1.267, zt: -1.133, r: .322, xd: .652, xt: .64 }, VB = .62;
// Estações do bico à traseira: C = linha de centro (y, z), B = linha de cintura (x, y, z), S = soleira (x, y, z), n = quão quadrada é a seção, L = quanto o vidro inclina, b = barriga da porta.
//        C.y   C.z     B.x   B.y   B.z     S.x   S.y   S.z    n    L    b
const E = [
  [.330, 1.660, .300, .325, 1.620, .28, .30, 1.60, 2.2, 0, 0],
  [.450, 1.768, .310, .440, 1.712, .28, .30, 1.60, 2.2, 0, 0],
  [.580, 1.785, .315, .550, 1.728, .28, .30, 1.60, 2.2, 0, 0],
  [.700, 1.733, .335, .650, 1.675, .30, .30, 1.56, 2.2, 0, 0],
  [.802, 1.640, .365, .718, 1.570, .33, .30, 1.48, 2.2, 0, 0],
  [.887, 1.500, .410, .775, 1.420, .38, .30, 1.36, 2.2, 0, 0],
  [.952, 1.320, .465, .818, 1.250, .44, .30, 1.22, 2.2, 0, 0],
  [1.004, 1.050, .550, .862, 1.000, .52, .30, 1.00, 2.3, 0, 0],
  [1.032, .800, .620, .897, .790, .60, .30, .79, 2.5, .02, .004],
  [1.052, .675, .650, .912, .685, .635, .30, .685, 3.0, .08, .010],
  [1.180, .560, .668, .920, .580, .655, .30, .58, 3.6, .16, .014],
  [1.305, .470, .680, .925, .480, .662, .30, .48, 3.9, .21, .016],
  [1.390, .375, .688, .927, .370, .668, .30, .37, 4.0, .225, .016],
  [1.444, .220, .695, .929, .210, .673, .30, .21, 4.0, .225, .016],
  [1.486, .000, .701, .930, .000, .677, .30, .00, 4.0, .225, .016],
  [1.500, -.250, .705, .930, -.250, .680, .30, -.25, 4.0, .225, .016],
  [1.490, -.500, .704, .930, -.500, .680, .30, -.50, 3.9, .225, .016],
  [1.453, -.750, .696, .926, -.730, .672, .30, -.73, 3.7, .205, .014],
  [1.380, -.985, .673, .913, -.930, .650, .30, -.93, 3.4, .17, .010],
  [1.268, -1.195, .630, .885, -1.110, .605, .30, -1.11, 3.1, .13, .006],
  [1.110, -1.405, .570, .838, -1.290, .545, .30, -1.29, 2.7, .08, 0],
  [.942, -1.580, .500, .765, -1.465, .475, .30, -1.45, 2.4, .03, 0],
  [.770, -1.705, .435, .670, -1.600, .42, .30, -1.56, 2.3, 0, 0],
  [.600, -1.775, .392, .550, -1.690, .38, .30, -1.64, 2.3, 0, 0],
  [.445, -1.795, .372, .430, -1.715, .36, .30, -1.66, 2.3, 0, 0],
  [.335, -1.775, .360, .330, -1.700, .35, .30, -1.66, 2.3, 0, 0]];
const T = [0]; for (let i = 1; i < E.length; i++) T.push(T[i - 1] + (Math.hypot(E[i][0] - E[i - 1][0], E[i][1] - E[i - 1][1]) + Math.hypot(E[i][2] - E[i - 1][2], E[i][3] - E[i - 1][3], E[i][4] - E[i - 1][4])) / 2);
const TT = T.at(-1), est = spline(T.map(t => t / TT), E); export const NOS = T.map(t => t / TT);
export function corpo(u, v) {
  u = clamp(u, -.02, 1.02); const [cy, cz, bx, by, bz, sx, sy, sz, n, L, bar] = est(u), a = Math.abs(v), s = Math.sign(v) || 1;
  if (a <= VB) { const f = a / VB * Math.PI / 2, c = Math.cos(f), i = Math.sin(f), r = Math.pow(Math.pow(Math.max(c, 0), n) + Math.pow(i, n), -1 / n), h = Math.max(c, 0) * r; return [s * bx * i * r * (1 - L * h), by + (cy - by) * h, bz + (cz - bz) * h]; }
  const t = (a - VB) / (1 - VB); return [s * (bx + (sx - bx) * t * t * t + bar * Math.sin(Math.PI * Math.min(t * 1.15, 1)) ** .8), mix(by, sy, t), mix(bz, sz, t)];
}
// comprimento da linha de centro até u, para desenhar capô e tampa do motor "desenrolados"
const ACC = [0]; { let p = corpo(0, 0); for (let i = 1; i <= 800; i++) { const q = corpo(i / 800, 0); ACC.push(ACC[i - 1] + len(sub(q, p))); p = q; } }
export const arco = u => { const x = clamp(u) * 800, i = Math.min(799, x | 0); return mix(ACC[i], ACC[i + 1], x - i); };
// ponto da carroceria mais perto de q (Gauss-Newton com semente de grade)
export function gruda(q, S = corpo) {
  let b = 1e9, u = 0, v = 0; for (let i = 0; i <= 60; i++) for (let j = -20; j <= 20; j++) { const d = len(sub(S(i / 60, j / 20), q)); if (d < b) { b = d; u = i / 60; v = j / 20; } }
  for (let k = 0; k < 20; k++) { const e = 1e-4, p = S(u, v), r = sub(q, p), a = sub(S(u + e, v), p).map(x => x / e), c = sub(S(u, v + e), p).map(x => x / e), A = dot(a, a), B = dot(a, c), C = dot(c, c), D = A * C - B * B || 1, x = dot(a, r), y = dot(c, r); u = clamp(u + clamp((C * x - B * y) / D, -.03, .03)); v = clamp(v + clamp((A * y - B * x) / D, -.05, .05), -1, 1); }
  return { u, v, p: S(u, v), n: normalDe(S, u, v) };
}
// Para-lama = raiz na carroceria, crista e beiço do arco; a seção é uma Bézier cúbica entre eles.
function paralama(R, K, Lp, farol) {
  const rz = R.map(p => { const g = gruda(p); return add(g.p, g.n, -.006); }), t = [0]; for (let i = 1; i < R.length; i++) t.push(t[i - 1] + (len(sub(rz[i], rz[i - 1])) + 2 * Math.hypot(K[i][0] - K[i - 1][0], K[i][1] - K[i - 1][1]) + len(sub(Lp[i], Lp[i - 1]))) / 4);
  const s = spline(t.map(x => x / t.at(-1)), R.map((_, i) => [...rz[i], ...K[i], ...Lp[i]]));
  const base = (u, v) => { const q = s(u), r = [q[0], q[1], q[2]], l = [q[5], q[6], q[7]], a = [mix(r[0], l[0], .42), q[3], q[4]], xo = l[0] + .014, b = [xo, mix(q[3], l[1], .34), mix(q[4], l[2], .34)], w = 1 - v; return [0, 1, 2].map(i => w * w * w * r[i] + 3 * w * w * v * a[i] + 3 * w * v * v * b[i] + v * v * v * l[i]); };
  return farol ? (u, v) => farol(base(u, v), base, u, v) : base;
}
// Farol em pé: o para-lama sobe num copo cilíndrico. União suave ao longo do raio que sai de dentro do para-lama.
export const FAROL = { x: .555, y: .640, z: 1.782, r: .104, inc: .10 };
const O = [.555, .42, 1.40], EF = norm([.0, Math.sin(FAROL.inc), Math.cos(FAROL.inc)]);
export const eixoFarol = EF;
const copo = p => { const d = sub(p, [FAROL.x, FAROL.y, FAROL.z]), h = dot(d, EF), r = len(sub(d, EF.map(x => x * h))), a = r - FAROL.r, b = h, k = .012; const x = Math.max(a + k, 0), y = Math.max(b + k, 0); return Math.min(Math.max(a, b) + k, 0) + Math.hypot(x, y) - k; };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * h * k / 6; };
const comFarol = p => {
  const d = norm(sub(p, O)), L = len(sub(p, O)); if (dot(d, norm(sub([FAROL.x, FAROL.y, FAROL.z], O))) < .35) return p; const f = s => smin(s, copo(add(p, d, s)), .075); if (f(0) >= 0) return p;
  let a = 0, b = .3; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } return add(p, d, (a + b) / 2);
};
const RD = [[.66, .30, .665], [.67, .42, .685], [.685, .54, .735], [.68, .71, .85], [.62, .79, .95], [.50, .828, 1.155], [.45, .815, 1.28], [.40, .76, 1.44], [.355, .70, 1.60], [.325, .62, 1.70], [.312, .52, 1.735], [.305, .42, 1.72], [.30, .34, 1.66]];
const KD = [[.29, .69], [.44, .71], [.585, .765], [.73, .86], [.825, .97], [.875, 1.14], [.865, 1.28], [.83, 1.47], [.765, 1.65], [.68, 1.77], [.56, 1.83], [.44, 1.83], [.345, 1.79]];
const LD = [[.755, .275, .90], [.76, .38, .915], [.765, .475, .945], [.768, .575, 1.005], [.77, .64, 1.085], [.77, .68, 1.20], [.77, .684, 1.29], [.77, .66, 1.39], [.768, .61, 1.475], [.765, .54, 1.54], [.76, .46, 1.585], [.75, .385, 1.60], [.735, .32, 1.60]];
const RT = [[.675, .33, -.637], [.685, .46, -.652], [.70, .625, -.72], [.70, .773, -.84], [.69, .83, -.97], [.65, .86, -1.12], [.585, .848, -1.275], [.50, .765, -1.48], [.45, .66, -1.60], [.405, .54, -1.69], [.385, .43, -1.715], [.37, .34, -1.70]];
const KT = [[.32, -.655], [.47, -.67], [.66, -.735], [.82, -.85], [.885, -.97], [.92, -1.13], [.905, -1.29], [.82, -1.50], [.70, -1.655], [.56, -1.755], [.44, -1.79], [.345, -1.775]];
const LT = [[.765, .285, -.775], [.765, .39, -.78], [.768, .50, -.82], [.77, .60, -.885], [.772, .665, -.975], [.772, .703, -1.115], [.772, .68, -1.24], [.772, .615, -1.355], [.768, .54, -1.43], [.76, .46, -1.475], [.745, .385, -1.50], [.72, .325, -1.51]];
export const arcoD = LD.map(p => [p[2], p[1]]), arcoT = LT.map(p => [p[2], p[1]]);
export const dianteiro = paralama(RD, KD, LD, comFarol), traseiro = paralama(RT, KT, LT);
