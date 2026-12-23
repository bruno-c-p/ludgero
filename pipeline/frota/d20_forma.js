// Chevrolet D-20 Custom de Luxe cabine simples (1985 a 1992): a pele. Medidas reais: 4,82 x 2,00 x 1,83 m, entre-eixos 2,90 m. As curvas saíram de quatro fotos resolvidas juntas (câmera, pontos e contorno), com erro médio de 4 px. A traseira não aparece em nenhuma e foi feita de memória.
import { cria } from './serie_forma.js';
import { suave } from './geo.js'; import { smax, arcoD } from './serie_forma.js';
export const EIXO = { zd: 1.495, zt: -1.405, r: .372, xd: .785, xt: .765 };
export const ARCO = { d: { z: 1.520, y: .470, r: .430 }, t: { z: -1.365, y: .440, r: .415 } };
export const PAR = { volumes: 3, cintura: 1.27, arcos: [ARCO.d, ARCO.t],
  W: [[0.4, 0.921], [0.55, 0.938], [0.7, 0.946], [0.85, 0.953], [1, 0.952], [1.12, 0.942], [1.24, 0.913], [1.36, 0.874], [1.5, 0.827], [1.7, 0.747]],
  Pb: [[-2.35, -0.024], [-1.6, -0.006], [-0.8, 0.010], [0, 0.018], [0.8, 0.015], [1.5, 0.006], [1.9, -0.016], [2.2, -0.050]],
  Pc: [[-0.4, 0.036], [0, 0.013], [0.4, -0.009], [0.9, -0.029]],
  frente: [[0.5, 2.238], [0.65, 2.263], [0.8, 2.277], [0.95, 2.277], [1.08, 2.269], [1.16, 2.248]],
  tampa: [[0.5, -2.330], [0.7, -2.336], [0.9, -2.342], [1.1, -2.350], [1.25, -2.359]],
  vigia: [[1.25, -0.322], [1.4, -0.354], [1.55, -0.370], [1.7, -0.366]],
  capo: [[-2.35, 1.276], [-1.6, 1.280], [-0.8, 1.287], [0, 1.297], [0.6, 1.300], [1, 1.300], [1.4, 1.287], [1.8, 1.263], [2.15, 1.225]],
  teto: [[-0.4, 1.775], [-0.1, 1.820], [0.2, 1.826], [0.4, 1.811], [0.6, 1.777]],
  brisa: [[1.24, 0.935], [1.35, 0.834], [1.48, 0.714], [1.6, 0.607], [1.72, 0.506]],
  k: { c2: 0.012, c4: 0.088, f2: 0.107, f4: 0.001, b2: 0.118, t2: 0.048, t4: 0.014, r2: 0.026, r4: 0.061, v2: 0.039, v4: 0.028, cl: 0.060, fl: 0.050, rl: 0.040, bl: 0.055, tl: 0.084, vl: 0.050, cf: 0.028, tb: 0.045, tv: 0.050, ct: 0.029, cc: 0.040, pl: 0.000, pk: 0.035, as: 0.020 } };
// caçamba: vão livre por dentro e caixas de roda
export const CACAMBA = { x: .830, z0: -2.225, z1: -.425, y: .742 }, CAIXA = { x: .580, y: .950, z: -1.400, l: .430 };
const bloco = (p, c, h, r) => { const q = [0, 1, 2].map(i => Math.abs(p[i] - c[i]) - h[i] + r); return Math.hypot(...q.map(a => Math.max(a, 0))) + Math.min(Math.max(...q), 0) - r; };
export const vao = (x, y, z) => { const C = CACAMBA; if (z > C.z1 + .1 || y < C.y - .1) return .1; const v = bloco([x, y, z], [0, C.y + .6, (C.z0 + C.z1) / 2], [C.x, .6, (C.z1 - C.z0) / 2], .025), c = bloco([x, y, z], [CAIXA.x + .3, C.y, CAIXA.z], [.3, CAIXA.y - C.y, CAIXA.l], .05); return smax(v, -c, .025); };
// vinco abaixo dos ganchos, alargador dos arcos, meio do capô mais alto e, por fim, o buraco da caçamba
export const forma = cria(PAR, (f, x, y, z) => {
  if (x > .7) { f -= .013 * suave(1.120, 1.096, y); for (const a of [ARCO.d, ARCO.t]) { const d = arcoD(a, z, y); if (d < .16) f -= .016 * suave(.116, .092, y > a.y ? d : Math.abs(z - a.z) - a.r) * suave(2.10, 2.0, z); } }
  if (z > .9 && y > 1.06) f -= .010 * suave(.600, .560, x) * suave(2.17, 2.08, z) * suave(1.10, 1.22, z);
  return y > .6 && z < -.3 ? smax(f, -vao(x, y, z), .012) : f;
});
