// Peugeot 307 de cinco portas (frente de 2006 em diante, a do 2008 brasileiro): a pele do carro como campo implícito.
// Medidas de fábrica: 4,21 x 1,75 x 1,51 m, entre-eixos 2,608 m, pneus 205/55 R16. Mesmo método do Gol: cada vista vira uma curva e o carro é o encontro suave delas.
import { spline, suave, mix, implicita } from './geo.js';
export const EIXO = { zd: 1.21, zt: -1.398, r: .316, xd: .752, xt: .756 };
export const ARCO = { d: { z: 1.213, y: .318, r: .355 }, t: { z: -1.398, y: .320, r: .350 } };
const fn = (...P) => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
const lado = fn([.18, .800], [.28, .838], [.40, .860], [.52, .869], [.64, .871], [.76, .864], [.86, .848], [.94, .820], [1.00, .786], [1.10, .741], [1.22, .686], [1.34, .624], [1.44, .562], [1.52, .505]);
const planta = fn([-2.10, -.215], [-1.95, -.140], [-1.75, -.070], [-1.45, -.022], [-1.0, -.004], [-.4, 0], [.3, 0], [.9, -.004], [1.25, -.014], [1.50, -.038], [1.70, -.078], [1.88, -.135], [2.05, -.215]);
const frente = fn([.18, 2.020], [.235, 2.062], [.29, 2.068], [.36, 2.074], [.44, 2.090], [.52, 2.100], [.60, 2.096], [.66, 2.083], [.72, 2.054], [.78, 2.000], [.84, 1.92]);
export const tras = fn([.18, -2.00], [.28, -2.052], [.36, -2.066], [.44, -2.088], [.52, -2.104], [.62, -2.112], [.680, -2.110], [.708, -2.096], [.728, -2.066], [.755, -2.044], [.80, -2.040], [.86, -2.038], [.94, -2.020], [1.00, -1.986], [1.08, -1.906], [1.18, -1.800], [1.28, -1.692], [1.36, -1.603], [1.44, -1.512]);
const capo = fn([.3, 1.075], [.7, 1.058], [1.0, 1.024], [1.17, .996], [1.35, .957], [1.52, .911], [1.68, .862], [1.82, .812], [1.94, .760], [2.05, .705]);
const teto = fn([-1.75, 1.372], [-1.55, 1.410], [-1.25, 1.452], [-.95, 1.483], [-.6, 1.503], [-.3, 1.506], [-.05, 1.496], [.15, 1.478], [.35, 1.448], [.6, 1.392]);
const brisa = fn([.90, 1.330], [1.00, 1.140], [1.08, .990], [1.18, .790], [1.28, .580], [1.37, .375], [1.44, .195], [1.50, .02]);
const incl = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export const recuoBrisa = x => .40 * x * x, recuoFrente = x => .20 * x * x + .42 * x ** 4, recuoTras = x => .13 * x * x + .26 * x ** 4;
export const vinco = z => .826 - .044 * z;                         // linha das maçanetas, subindo para trás
export const CONCHA = [[-.075, .860], [-1.010, .898]];
export const vincoX = z => mix(.20, .56, suave(2.0, 1.1, z));     // dobra do capô: sai do emblema e abre até a coluna
function pele(p) {
  const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x, cab = suave(.95, 1.12, y);
  const t = y - vinco(z), v = .0075 * (t > 0 ? suave(.050, 0, t) : suave(-.13, 0, t)) * suave(1.15, .80, z) * suave(-1.75, -1.3, z);
  const L = x - (lado(y) + v + planta(z) - cab * .010 * suave(.0, .7, z));
  const dobra = .013 * suave(.060, -.020, x - vincoX(z)) * suave(1.98, 1.80, z) * suave(1.0, 1.15, z);
  const C = (y - dobra - (capo(z) - .070 * x2 - .125 * x2 * x2)) * .95, F = (z - (frente(y) - recuoFrente(x))) * incl(frente, y), baixo = smax(C, F, .06);
  const T = y - (teto(z) - .085 * x2 - .03 * x2 * x2), B = (z - (brisa(y) - recuoBrisa(x))) * incl(brisa, y), cima = smax(smax(T, B, .075), .84 - y, .02);
  const R = ((tras(y) + recuoTras(x)) - z) * incl(tras, y);
  let f = smax(smin(baixo, cima, .045), R, mix(.07, .06, cab)); f = smax(f, L, mix(.13, .115, suave(.92, 1.15, y)));
  if (x > .55) { for (const a of [ARCO.d, ARCO.t]) { const d = Math.hypot(z - a.z, y - a.y) - a.r; f -= .017 * suave(.075, .0, d) * suave(.58, .74, x); } f -= .014 * suave(.392, .335, y) * suave(-1.06, -.98, z) * suave(.87, .80, z); }
  if (y < .4 && x > .2 && z > 1.4) f -= .030 * suave(.338, .296, y) * suave(.22, .56, x) * suave(1.50, 1.64, z);
  if (y < .4 && z < -1.5) f -= .024 * suave(.345, .304, y) * suave(-1.62, -1.78, z);
  for (const [a, b] of CONCHA) { const d = Math.hypot((z - a) / .062, (y - b) / .040); if (d < 1 && x > .6) f += .015 * (1 - d * d) ** 2; } // concha atrás da maçaneta
  return f;
}
export const S = implicita(pele);
