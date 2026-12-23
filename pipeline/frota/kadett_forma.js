// Chevrolet Kadett SL três portas (1989 a 1993): a pele. Medidas reais: 4,00 x 1,66 x 1,39 m, entre-eixos 2,520 m. As curvas saíram de cinco fotos resolvidas juntas (câmera, pontos e contorno), com erro médio de 6 mm.
import { cria } from './serie_forma.js';
import { suave, mix } from './geo.js';
export const EIXO = { zd: 1.258, zt: -1.250, r: .289, xd: .695, xt: .695 };
export const ARCO = { d: { z: 1.255, y: .300, r: .340 }, t: { z: -1.245, y: .300, r: .340 } };
export const PAR = { volumes: 2, cintura: 0.93, arcos: [ARCO.d, ARCO.t],
  W: [[0.2, 0.763], [0.35, 0.804], [0.5, 0.830], [0.65, 0.827], [0.78, 0.799], [0.9, 0.753], [1, 0.698], [1.12, 0.641], [1.24, 0.581], [1.36, 0.511]],
  Pb: [[-1.95, -0.125], [-1.5, -0.073], [-1, -0.040], [-0.4, -0.031], [0.4, -0.024], [1.1, -0.033], [1.5, -0.068], [1.9, -0.133]],
  Pc: [[-1.7, -0.067], [-1.1, -0.009], [-0.5, 0.013], [0.1, 0.001], [0.8, -0.010]],
  frente: [[0.2, 1.858], [0.35, 1.911], [0.5, 1.934], [0.62, 1.930], [0.75, 1.885], [0.85, 1.790]],
  tampa: [[0.25, -1.781], [0.4, -1.849], [0.55, -1.888], [0.7, -1.898], [0.85, -1.903], [0.98, -1.869]],
  vigia: [[0.9, -1.949], [1, -1.812], [1.12, -1.563], [1.22, -1.356], [1.34, -1.117]],
  capo: [[-1.8, 0.936], [-0.6, 0.962], [0.2, 0.967], [0.7, 0.971], [1, 0.955], [1.3, 0.925], [1.6, 0.869], [1.85, 0.771]],
  teto: [[-1.4, 1.278], [-1.1, 1.354], [-0.7, 1.397], [-0.3, 1.401], [0, 1.388], [0.2, 1.353], [0.4, 1.293]],
  brisa: [[0.9, 0.879], [1, 0.743], [1.12, 0.575], [1.24, 0.400], [1.34, 0.251]],
  k: { c2: 0.046, c4: 0.157, f2: 0.131, f4: 0.140, b2: 0.161, t2: 0.048, t4: 0.035, r2: 0.046, r4: 0.064, v2: 0.027, v4: -0.047, cl: 0.095, fl: 0.089, rl: 0.074, bl: 0.058, tl: 0.081, vl: 0.071, cf: 0.055, tb: 0.055, tv: 0.057, ct: 0.049, cc: 0.048, pl: 0.014, pk: 0.035, as: 0.020 } };
// os para-choques envolventes saem da própria pele: um degrau em cima, 6 cm para fora no meio e quase nada perto do arco. Na frente o degrau desce para a grade caber
export const forma = cria(PAR, (f, x, y, z) => {
  if (z > 1.3) { const t = mix(.515, .580, suave(.275, .325, x)); return f - mix(.010, .064, suave(1.50, 1.84, z)) * suave(t + .006, t - .030, y) * mix(.62, 1, suave(.29, .44, y)) + .006 * Math.exp(-(((y - .517) / .007) ** 2)) * suave(.33, .38, x); }
  if (z < -1.3) return f - mix(.010, .056, suave(-1.48, -1.80, z)) * suave(.586, .550, y) * mix(.62, 1, suave(.34, .46, y)) + .006 * Math.exp(-(((y - .535) / .007) ** 2));
  return f;
});
