// Gol "bolinha" (1994 a 1999), duas portas: a pele do carro como campo implícito. Medidas reais: 3,81 x 1,65 x 1,41 m, entre-eixos 2,47 m.
// Cada vista vira uma curva (meia-largura por altura, frente, traseira, capô, teto, para-brisa) e o carro é o encontro suave delas.
import { spline, clamp, suave, mix, implicita } from './geo.js';
export const EIXO = { zd: 1.04, zt: -1.43, r: .29, xd: .690, xt: .690 };
export const ARCO = { d: { z: 1.045, y: .292, r: .352 }, t: { z: -1.43, y: .302, r: .335 } };
// curva por pontos, reta para fora das pontas
const fn = (...P) => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
const lado = fn([.20, .738], [.32, .785], [.44, .811], [.56, .8215], [.68, .820], [.80, .806], [.88, .785], [.95, .752], [1.05, .708], [1.18, .651], [1.31, .592], [1.42, .538]);
const planta = fn([-1.9, -.115], [-1.65, -.066], [-1.4, -.034], [-1.05, -.010], [-.6, 0], [.0, .001], [.6, 0], [1.0, -.003], [1.3, -.010], [1.55, -.026], [1.75, -.048], [1.9, -.075]);
const frente = fn([.20, 1.770], [.30, 1.828], [.40, 1.866], [.50, 1.880], [.60, 1.870], [.68, 1.846], [.75, 1.815], [.80, 1.785]);
// para-choque da frente: face quase em pé, quina marcada em cima e um degrau (DEGRAU) na altura da entrada de ar
export const DEGRAU = .462; const frenteC = fn([.20, 1.782], [.27, 1.826], [.35, 1.852], [.44, 1.862], [.52, 1.866], [.590, 1.866], [.622, 1.856], [.645, 1.836]);
const tras = fn([.20, -1.80], [.32, -1.842], [.45, -1.862], [.58, -1.856], [.66, -1.828], [.76, -1.812], [.86, -1.800], [.93, -1.782], [.99, -1.738], [1.06, -1.642], [1.16, -1.495], [1.27, -1.330], [1.35, -1.207], [1.44, -1.07]);
const capo = fn([.3, .985], [.7, .992], [.95, .992], [1.15, .974], [1.35, .938], [1.52, .899], [1.66, .862], [1.78, .826], [1.90, .784]);
const teto = fn([-1.45, 1.285], [-1.25, 1.336], [-1.0, 1.375], [-.7, 1.400], [-.3, 1.411], [.0, 1.409], [.2, 1.401], [.36, 1.386], [.55, 1.358]);
const brisa = fn([.88, 1.225], [.97, 1.058], [1.08, .868], [1.20, .660], [1.30, .478], [1.38, .322], [1.46, .16]);
const incl = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export const recuoBrisa = x => .60 * x * x, recuoFrente = x => .12 * x * x + .23 * x ** 4, recuoTras = x => .12 * x * x + .22 * x ** 4;
export const LINHA = .630; // junta de cima dos para-choques
export const vincoX = z => mix(.535, .400, suave(.95, 1.80, z)); // ressalto do capô: uma linha de cada lado, fechando para a grade
function pele(p, choque) {
  const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x;
  const cab = suave(.93, 1.12, y), L = x - (lado(y) + planta(z) - cab * .045 * suave(-.5, -1.5, z) - cab * .012 * suave(.0, .7, z));
  const vinco = .011 * suave(.026, -.008, x - vincoX(z)) * suave(1.88, 1.72, z) * suave(.95, 1.10, z);
  const C = (y - vinco - (capo(z) - .055 * x2 - .075 * x2 * x2)) * .97, F = (z - ((choque ? frenteC : frente)(y) - recuoFrente(x))) * .97, baixo = smax(C, F, .075);
  const T = y - (teto(z) - .10 * x2), B = (z - (brisa(y) - recuoBrisa(x))) * incl(brisa, y), cima = smax(smax(T, B, .085), .84 - y, .02);
  const R = ((tras(y) + recuoTras(x)) - z) * incl(tras, y);
  let f = smax(smin(baixo, cima, .045), R, mix(.10, .075, cab)); f = smax(f, L, mix(.125, .13, suave(.90, 1.15, y)));
  // para-choques: outra casca, um dedo para fora
  if (choque) f -= .013 * (suave(1.18, 1.30, z) + suave(-1.55, -1.68, z)) + .022 * suave(-1.70, -1.80, z) - .009 * suave(DEGRAU + .004, DEGRAU - .020, y) * suave(1.12, 1.30, z);
  // beiço dos arcos e soleira
  if (x > .55) { for (const a of [ARCO.d, ARCO.t]) { const d = Math.hypot(z - a.z, y - a.y) - a.r; f -= .009 * Math.exp(-((d / .038) ** 2)) * suave(.55, .70, x); } f -= .010 * suave(.365, .305, y) * suave(-1.10, -1.02, z) * suave(.70, .62, z); }
  return f;
}
export const S = implicita(p => pele(p, 0)), SC = implicita(p => pele(p, 1)), SR = implicita(p => pele(p, p[1] < LINHA)); // carroceria, para-choques e as duas juntas (só para lançar raios)
