// Chevrolet Astra cinco portas (2003 a 2011): a pele. Medidas reais: 4,20 x 1,71 x 1,43 m, entre-eixos 2,61 m. As curvas saíram de quatro fotos de fábrica resolvidas juntas (câmera, pontos e contorno), com erro médio de 2,5 px nos pontos.
import { cria } from './serie_forma.js';
import { suave } from './geo.js';
export const EIXO = { zd: 1.305, zt: -1.304, r: .314, xd: .700, xt: .695 };
export const ARCO = { d: { z: 1.306, y: .318, r: .338 }, t: { z: -1.318, y: .312, r: .332 } };
export const PAR = { volumes: 3, cintura: 0.95, arcos: [ARCO.d, ARCO.t],
  W: [[0.2, 0.757], [0.35, 0.814], [0.5, 0.857], [0.65, 0.867], [0.78, 0.844], [0.9, 0.797], [1, 0.742], [1.12, 0.690], [1.24, 0.640], [1.36, 0.574]],
  Pb: [[-1.9, -0.103], [-1.5, -0.044], [-1, -0.018], [-0.4, -0.015], [0.4, -0.019], [1.1, -0.027], [1.6, -0.067], [2, -0.153]],
  Pc: [[-1.7, -0.076], [-1.1, -0.023], [-0.5, -0.007], [0.1, -0.022], [0.9, -0.034]],
  frente: [[0.2, 2.076], [0.35, 2.132], [0.5, 2.118], [0.62, 2.082], [0.74, 2.021], [0.85, 1.848]],
  tampa: [[0.25, -1.883], [0.4, -1.947], [0.55, -1.951], [0.7, -1.926], [0.85, -1.913], [1, -1.911]],
  vigia: [[0.95, -1.878], [1.08, -1.704], [1.18, -1.546], [1.28, -1.362], [1.38, -1.175]],
  capo: [[-1.95, 1.039], [-1.6, 1.067], [-1, 1.055], [0, 1.032], [0.7, 1.038], [1, 1.000], [1.3, 0.947], [1.6, 0.881], [1.95, 0.783]],
  teto: [[-1.2, 1.401], [-0.9, 1.424], [-0.5, 1.438], [-0.1, 1.427], [0.1, 1.404], [0.3, 1.361], [0.5, 1.301]],
  brisa: [[0.92, 1.095], [1.02, 0.942], [1.12, 0.778], [1.24, 0.575], [1.36, 0.362]],
  k: { c2: 0.025, c4: 0.092, f2: 0.236, f4: 0.192, b2: 0.167, t2: 0.015, t4: 0.051, r2: 0.081, r4: 0.079, v2: 0.115, v4: 0.010, cl: 0.111, fl: 0.108, rl: 0.089, bl: 0.082, tl: 0.081, vl: 0.066, cf: 0.059, tb: 0.047, tv: 0.130, ct: 0.050, cc: 0.046, pl: 0.014, pk: 0.038, as: 0.021 } };
// aba saltada em volta das rodas, soleira de um dedo e queixo embaixo do para-choque
const aba = (y, z, a) => { const d = Math.hypot(z - a.z, y - a.y); return .0075 * suave(a.r + .052, a.r + .040, d) * suave(a.r - .06, a.r - .02, d); };
export const forma = cria(PAR, (f, x, y, z) => {
  if (x > .6) f -= z > 0 ? aba(y, z, ARCO.d) : aba(y, z, ARCO.t);
  if (z > 1.45) return f - .008 * suave(.330, .290, y) * suave(1.62, 1.8, z);
  if (z < -1.45) return f - .012 * suave(.662, .630, y) * suave(-1.55, -1.75, z);
  return x > .6 ? f - .014 * suave(.352, .322, y) * suave(1.0, .93, z) * suave(-1.02, -.95, z) : f;
});
