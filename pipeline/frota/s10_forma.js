// Chevrolet S10 cabine simples (1995 a 1997): a pele. Medidas reais: 4,80 x 1,73 x 1,65 m, entre-eixos 2,75 m. As curvas saíram de quatro fotos de fábrica resolvidas juntas (câmera, pontos e contorno), com erro médio de 4 px.
import { cria } from './serie_forma.js';
import { suave } from './geo.js'; import { smax, arcoD } from './serie_forma.js';
export const EIXO = { zd: 1.378, zt: -1.374, r: .346, xd: .722, xt: .715 };
export const ARCO = { d: { z: 1.392, y: .468, r: .384 }, t: { z: -1.366, y: .478, r: .392 } };
export const PAR = { volumes: 3, cintura: 1.08, arcos: [ARCO.d, ARCO.t],
  W: [[0.35, 0.669], [0.5, 0.749], [0.65, 0.820], [0.8, 0.859], [0.92, 0.856], [1.02, 0.830], [1.12, 0.792], [1.24, 0.749], [1.38, 0.702], [1.52, 0.651]],
  Pb: [[-2.4, -0.017], [-1.6, 0.002], [-0.8, -0.000], [0, 0.000], [0.8, -0.006], [1.5, -0.035], [1.9, -0.090], [2.2, -0.165]],
  Pc: [[-0.4, 0.015], [0, -0.000], [0.4, -0.015], [0.9, -0.028]],
  frente: [[0.4, 2.128], [0.52, 2.182], [0.64, 2.214], [0.72, 2.206], [0.8, 2.190], [0.88, 2.166], [0.96, 2.110]],
  tampa: [[0.4, -2.421], [0.6, -2.420], [0.8, -2.418], [0.95, -2.417], [1.07, -2.416]],
  vigia: [[1.1, -0.474], [1.25, -0.454], [1.4, -0.406], [1.55, -0.336]],
  capo: [[-2.4, 1.182], [-1.6, 1.182], [-0.8, 1.182], [0, 1.179], [0.6, 1.175], [1, 1.158], [1.4, 1.114], [1.8, 1.038], [2.1, 0.950]],
  teto: [[-0.5, 1.622], [-0.2, 1.654], [0, 1.653], [0.2, 1.642], [0.4, 1.604]],
  brisa: [[1.06, 1.003], [1.18, 0.845], [1.3, 0.699], [1.42, 0.553], [1.54, 0.427]],
  k: { c2: 0.019, c4: 0.005, f2: 0.183, f4: 0.235, b2: 0.080, t2: 0.037, t4: 0.055, r2: 0.011, r4: 0.013, v2: 0.034, v4: -0.047, cl: 0.083, fl: 0.085, rl: 0.040, bl: 0.053, tl: 0.079, vl: 0.070, cf: 0.026, tb: 0.047, tv: 0.039, ct: 0.030, cc: 0.030, pl: 0.000, pk: 0.035, as: 0.020 } };
// caçamba: vão livre por dentro e caixas de roda
export const CACAMBA = { x: .735, z0: -2.340, z1: -.560, y: .722 }, CAIXA = { x: .545, y: .905, z: -1.370, l: .410 };
const bloco = (p, c, h, r) => { const q = [0, 1, 2].map(i => Math.abs(p[i] - c[i]) - h[i] + r); return Math.hypot(...q.map(a => Math.max(a, 0))) + Math.min(Math.max(...q), 0) - r; };
export const vao = (x, y, z) => { const C = CACAMBA; if (z > C.z1 + .1 || y < C.y - .1) return .1; const v = bloco([x, y, z], [0, C.y + .6, (C.z0 + C.z1) / 2], [C.x, .6, (C.z1 - C.z0) / 2], .025), c = bloco([x, y, z], [CAIXA.x + .3, C.y, CAIXA.z], [.3, CAIXA.y - C.y, CAIXA.l], .05); return smax(v, -c, .025); };
// aba em volta das rodas, degrau do para-choque da frente e, por fim, o buraco da caçamba
export const forma = cria(PAR, (f, x, y, z) => {
  if (x > .6) for (const a of [ARCO.d, ARCO.t]) { const d = arcoD(a, z, y); if (d < .12) f -= .011 * suave(.050, .036, y > a.y ? d : Math.abs(z - a.z) - a.r) * suave(.60, .68, y); }
  if (z > 1.5) f -= (.036 * suave(.722, .690, y) + .045 * suave(.640, .460, y)) * suave(1.62, 1.90, z);
  return y > .6 && z < -.45 ? smax(f, -vao(x, y, z), .012) : f;
});
