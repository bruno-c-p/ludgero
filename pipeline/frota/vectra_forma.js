// Chevrolet Vectra sedã da segunda geração, já com a frente de 2000: a pele. Medidas reais: 4,49 x 1,71 x 1,42 m, entre-eixos 2,64 m. As curvas saíram de quatro fotos de fábrica resolvidas juntas (câmera, pontos e contorno), com erro médio de 8 mm no contorno.
import { cria } from './serie_forma.js';
import { suave, mix } from './geo.js';
export const EIXO = { zd: 1.322, zt: -1.314, r: .316, xd: .700, xt: .702 };
export const ARCO = { d: { z: 1.322, y: .322, r: .345 }, t: { z: -1.320, y: .318, r: .340 } };
export const PAR = { volumes: 3, cintura: 0.95, arcos: [ARCO.d, ARCO.t],
  W: [[0.2, 0.766], [0.35, 0.810], [0.5, 0.840], [0.65, 0.850], [0.78, 0.840], [0.9, 0.801], [1, 0.751], [1.12, 0.693], [1.24, 0.639], [1.36, 0.580]],
  Pb: [[-2.3, -0.184], [-1.9, -0.101], [-1.2, -0.025], [-0.4, -0.012], [0.4, -0.012], [1.2, -0.023], [1.7, -0.063], [2.1, -0.164]],
  Pc: [[-1.8, -0.088], [-1.1, -0.016], [-0.4, 0.015], [0.2, 0.016], [0.9, 0.016]],
  frente: [[0.2, 2.056], [0.35, 2.115], [0.5, 2.135], [0.62, 2.120], [0.74, 2.063], [0.85, 1.916]],
  tampa: [[0.25, -2.194], [0.4, -2.261], [0.55, -2.270], [0.7, -2.252], [0.85, -2.250], [1, -2.243]],
  vigia: [[0.95, -1.751], [1.05, -1.608], [1.15, -1.466], [1.25, -1.307], [1.35, -1.131]],
  capo: [[-2.2, 1.030], [-1.9, 1.070], [-1.2, 1.059], [-0.6, 1.028], [0.2, 1.026], [0.8, 1.005], [1.15, 0.970], [1.5, 0.919], [1.85, 0.848], [2.05, 0.776]],
  teto: [[-1.2, 1.349], [-0.9, 1.400], [-0.5, 1.433], [-0.1, 1.426], [0.1, 1.405], [0.3, 1.361], [0.5, 1.297]],
  brisa: [[0.92, 1.009], [1.02, 0.858], [1.12, 0.709], [1.24, 0.518], [1.34, 0.347]],
  k: { c2: 0.033, c4: 0.157, f2: 0.221, f4: 0.187, b2: 0.230, t2: -0.004, t4: 0.046, r2: 0.116, r4: 0.148, v2: 0.127, v4: 0.036, cl: 0.132, fl: 0.112, rl: 0.112, bl: 0.071, tl: 0.099, vl: 0.102, cf: 0.053, tb: 0.051, tv: 0.056, ct: 0.051, cc: 0.047, pl: 0.011, pk: 0.034, as: 0.022 } };
// aba fina em volta das rodas, para-choques que saem da própria pele num degrau e soleira saltada
const aba = (y, z, a) => { const d = Math.hypot(z - a.z, y - a.y); return .0075 * suave(a.r + .046, a.r + .036, d) * suave(a.r - .06, a.r - .02, d); };
export const forma = cria(PAR, (f, x, y, z) => {
  if (x > .6) f -= z > 0 ? aba(y, z, ARCO.d) : aba(y, z, ARCO.t);
  if (z > 1.5) return f - .016 * suave(1.62, 1.95, z) * suave(.622, .594, y) - .010 * suave(.325, .290, y) * suave(1.7, 1.9, z);
  if (z < -1.5) return f - mix(.006, .024, suave(-1.62, -2.1, z)) * suave(.672, .575, y) + .020 * suave(.385, .355, y) * suave(-1.9, -2.05, z);
  return x > .6 ? f - .014 * suave(.340, .312, y) * suave(.98, .91, z) * suave(-1.03, -.96, z) : f;
});
