// Uno Mille (1990 a 1994), três portas, a frente original de grade preta com cinco riscos: a pele do carro. Medidas de fábrica: 3,64 x 1,55 x 1,45 m, entre-eixos 2,36 m.
// Os números de PAR saem de quatro fotos de fábrica: pontos achados em 3D e a silhueta. molde.js explica cada curva.
import * as M from './molde.js'; import { suave, mix } from './geo.js';
export const EIXO = { zd: 1.115, zt: -1.246, r: .278, xd: .668, xt: .678 };
export const PAR = {
  W: [[0.2, 0.725], [0.34, 0.757], [0.5, 0.775], [0.62, 0.779], [0.76, 0.776], [0.88, 0.746], [1, 0.706], [1.15, 0.643], [1.3, 0.582], [1.42, 0.545]],
  Pb: [[-1.9, -0.144], [-1.6, -0.082], [-1.2, -0.027], [-0.6, -0.002], [0, -0.006], [0.6, 0.029], [1.1, 0.024], [1.4, 0.007], [1.75, -0.015]],
  Pc: [[-1.8, -0.087], [-1.4, -0.034], [-0.9, 0.001], [-0.3, 0.016], [0.2, 0.046], [0.8, 0.052]],
  frente: [[0.4, 1.801], [0.58, 1.811], [0.7, 1.81], [0.8, 1.794]],
  frenteC: [[0.2, 1.754], [0.32, 1.815], [0.44, 1.857], [0.58, 1.864]],
  tampa: [[0.4, -1.688], [0.58, -1.706], [0.74, -1.716], [0.88, -1.724]],
  tampaC: [[0.24, -1.722], [0.36, -1.768], [0.48, -1.790], [0.58, -1.790]],
  vigia: [[0.86, -1.694], [0.98, -1.637], [1.12, -1.576], [1.26, -1.497], [1.4, -1.374]],
  capo: [[0.4, 1.033], [0.7, 1.017], [1, 0.992], [1.3, 0.95], [1.5, 0.915], [1.7, 0.867]],
  teto: [[-1.5, 1.416], [-1.1, 1.442], [-0.7, 1.455], [-0.3, 1.466], [0, 1.451], [0.2, 1.427]],
  brisa: [[0.88, 0.735], [1, 0.615], [1.14, 0.468], [1.28, 0.31], [1.42, 0.162]],
  k: { c2: -0.003, c4: 0.238, f2: 0.097, f4: 0.057, b2: 0.064, t2: 0.06, t4: -0.006, r2: 0.062, r4: -0.108, v2: -0.014, v4: -0.218, cf: 0.03, tb: 0.04, tv: 0.051, un: 0.03, rv: 0.05, r0: 0.045, cl: 0.04, fl: 0.05, rl: 0.05, bl: 0.05, tl: 0.07, vl: 0.06 },
  cinta: [.86, .98], zc: [.70, -1.50], arcos: { d: { z: 1.085, y: .330, r: .345 }, t: { z: -1.275, y: .312, r: .338 } }, labio: { h: .010, l: .032 },
};
export const PRESO = ['tb', 'un', 'r0', 'cl', 'fl', 'rl', 'bl', 'tl', 'vl'];
// onde o para-choque acaba e começa a lata
export const CORTES = { choque: p => Math.max(p[1] - (p[2] > 0 ? .589 : mix(.600, .620, suave(.5, .7, Math.abs(p[0])))), Math.min(PAR.arcos.d.z - p[2], p[2] - PAR.arcos.t.z)) };
// vinco grosso que corre a lateral na altura dos para-choques; embaixo dele a chapa recua
export const YV = .590;
export const relevo = (x, y, z, choque) => {
  if (choque) return z > 1.5 ? -.007 * suave(.008, 0, Math.abs(y - .452)) : 0; let o = 0;
  if (x > .6) { const fora = suave(.34, .40, Math.min(Math.hypot(z - PAR.arcos.d.z, y - .33), Math.hypot(z - PAR.arcos.t.z, y - .312))); o += (y > YV ? M.crista(y - YV, .0075, .050, .010) : .0065 * suave(-.018, .004, y - YV) - .003) * suave(.62, .70, x) * fora; }
  if (z > .6 && y > .7) o += .006 * suave(.462, .430, x - (1.70 - z) * .02) * suave(1.72, 1.45, z) * suave(.62, .80, z); // parte alta do capô
  if (z < -1.5 && y > .6 && y < .9 && x < .47) o -= .006 * suave(.838, .826, y) * suave(.47, .455, x); // rebaixo da placa na tampa
  return o; };
export const cria = P => M.forma(P, relevo); export default cria(PAR);
