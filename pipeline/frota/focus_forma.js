// Focus hatch de quatro portas (segunda geração, a vendida aqui de 2008 a 2013): a pele do carro como campo implícito. Medidas reais: 4,35 x 1,84 x 1,50 m, entre-eixos 2,64 m.
// Mesma receita do Gol: cada vista vira uma curva e o carro é o encontro suave delas.
import { spline, suave, mix, implicita, poli, M4 } from './geo.js';
export const EIXO = { zd: 1.24, zt: -1.40, r: .316, xd: .768, xt: .768 };
export const ARCO = { d: { z: 1.243, y: .318, r: .356 }, t: { z: -1.405, y: .322, r: .358 } };
// curva por pontos, reta para fora das pontas
const fn = (...P) => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
const lado = fn([.20, .846], [.32, .868], [.44, .884], [.56, .893], [.68, .897], [.78, .895], [.88, .882], [.96, .855], [1.04, .816], [1.16, .752], [1.28, .688], [1.40, .622], [1.48, .575]);
const planta = fn([-2.2, -.190], [-1.9, -.105], [-1.6, -.045], [-1.2, -.010], [-.7, 0], [.0, .001], [.6, -.001], [1.0, -.010], [1.3, -.020], [1.6, -.032], [1.85, -.064], [2.1, -.118]);
const frente = fn([.18, 2.040], [.26, 2.092], [.36, 2.118], [.48, 2.126], [.58, 2.118], [.66, 2.092], [.73, 2.050], [.79, 1.985]);
const tras = fn([.20, -2.090], [.32, -2.115], [.50, -2.120], [.70, -2.122], [.84, -2.130], [.93, -2.128], [.99, -2.106], [1.03, -2.068], [1.08, -1.990], [1.19, -1.765], [1.31, -1.510], [1.40, -1.315], [1.48, -1.13]);
const capo = fn([.9, 1.035], [1.05, 1.013], [1.17, .990], [1.38, .950], [1.59, .904], [1.80, .848], [1.92, .803], [2.02, .752], [2.12, .686]);
const teto = fn([-1.62, 1.345], [-1.45, 1.384], [-1.257, 1.424], [-1.046, 1.466], [-.835, 1.488], [-.624, 1.496], [-.413, 1.495], [-.203, 1.486], [.0, 1.470], [.166, 1.448], [.30, 1.420]);
const brisa = fn([.90, 1.255], [1.00, 1.055], [1.10, .855], [1.21, .643], [1.32, .432], [1.42, .230], [1.50, .06]);
const incl = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export const recuoBrisa = x => .27 * x * x, recuoFrente = x => .30 * x * x + .42 * x ** 4, recuoTras = x => .19 * x * x + .36 * x ** 4;
// junta de cima dos para-choques: na frente sobe da caixa de roda até o farol; atrás corre reta na lateral e desce um degrau debaixo da tampa
export const linhaF = z => mix(.618, .697, suave(1.48, 1.72, z)) + .032 * suave(1.80, 1.88, z), linhaT = (x, z) => mix(mix(.600, .708, suave(-1.57, -1.72, z)), .667, suave(.668, .628, Math.abs(x)));
// relevo da tampa de trás: rebaixo da placa e o friso em cima dele; maçanetas: [z, y]
const sim = P => [...P, ...P.slice().reverse().map(p => [-p[0], p[1]])], trapezio = poli(sim([[.450, .900], [.446, .868], [.330, .734], [.280, .718]]), .02);
export const friso = poli(sim([[.512, .925], [.474, .869]]), .004), rebaixo = p => p[2] < -1.8 ? Math.max(trapezio(p[0], p[1]), p[1] - .869) : 1, MACANETA = [[-.115, .832], [-1.065, .872]];
export const vincoX = z => mix(.60, .40, suave(1.05, 2.00, z)); // ressalto do capô: uma linha de cada lado, fechando para a grade
export const OMBRO = z => .845 + .028 * suave(.6, -1.8, z); // vinco que passa pelas maçanetas
function pele(p, choque) {
  const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x;
  const cab = suave(.98, 1.20, y), L0 = lado(y) + planta(z) - cab * .055 * suave(-.5, -1.6, z) - cab * .012 * suave(.0, .7, z);
  const L = x - L0 - .011 * suave(.030, -.012, y - OMBRO(z)) * suave(.14, .0, OMBRO(z) - y) * suave(1.45, 1.0, z);
  const vinco = .012 * suave(.030, -.010, x - vincoX(z)) * suave(2.06, 1.85, z) * suave(1.02, 1.20, z);
  const C = (y - vinco - (capo(z) - .070 * x2 - .16 * x2 * x2)) * .95, F = (z - (frente(y) - recuoFrente(x))) * .93, baixo = smax(C, F, .070);
  const T = y - (teto(z) - .115 * x2), B = (z - (brisa(y) - recuoBrisa(x))) * incl(brisa, y), cima = smax(smax(T, B, .070), .86 - y, .02);
  const R = ((tras(y) + recuoTras(x)) - z) * incl(tras, y);
  let f = smax(smin(baixo, cima, .035), R, mix(.12, .060, cab)); f = smax(f, L, mix(z > 0 ? .11 : .085, z > 0 ? .085 : .11, suave(.95, 1.10, y)));
  // para-choque de trás: degrau de um palmo para fora, com a borda de cima arredondada
  if (choque) f -= .070 * suave(-1.72, -2.00, z) * suave(.002, .085, linhaT(x, z) - y) * suave(.0, .12, y - .10) - .030 * suave(.44, .28, y) * suave(-1.8, -2.0, z);
  else if (z < -1.8 && y > .69) f += .024 * suave(.004, -.020, rebaixo(p)) * suave(.872, .850, y) + .021 * Math.exp(-(((y - .955) / .022) ** 2)) * suave(.60, .36, x) - .012 * suave(.006, -.010, friso(p[0], y));
  if (choque) f += .012 * suave(.512, .478, y) * suave(-1.75, -1.98, z) - .010 * suave(.330, .290, y) * suave(1.50, 1.66, z);
  if (x > .6) for (const [a, b] of MACANETA) { const d = Math.hypot(z - a, y - b + .004) / .058; if (d < 1.4) f += .014 * suave(1.05, .35, d); }
  // para-lamas estufados em volta das rodas, com a quina do lado de fora, e soleira
  if (x > .50) { for (const [a, l] of [[ARCO.d, .125], [ARCO.t, .150]]) { const d = Math.hypot(z - a.z, y - a.y) - a.r; f -= .020 * suave(l + .012, l - .045, d) * suave(.50, .70, x) * suave(-.30, .0, y - .05); } f -= .012 * suave(.300, .262, y) * suave(-1.10, -1.02, z) * suave(.84, .74, z); }
  return f;
}
export const S = implicita(p => pele(p, 0)), SC = implicita(p => pele(p, 1)), choque = p => p[2] > ARCO.d.z ? p[1] - linhaF(p[2]) : p[2] < -1.45 ? p[1] - linhaT(p[0], p[2]) : 1, SR = implicita(p => pele(p, choque(p) < 0)); // carroceria, para-choques e as duas juntas (só para lançar raios)
// retrovisor de fora, no lado s: a capa e, preso nela, o plano do vidro (olha para -z)
export const CAPA = s => M4([s * .975, 1.016, .612], [.02, s * .14, s * .03]), ESPELHO = s => CAPA(s).multiply(M4([s * .004, .005, -.0555], [0, s * .07, 0]));
