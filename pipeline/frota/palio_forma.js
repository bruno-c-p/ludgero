// Palio EDX 1.0 (1996 a 2000), cinco portas: a pele do carro. Medidas de fábrica: 3,735 x 1,614 x 1,445 m, entre-eixos 2,361 m.
// Os números de PAR saem de quatro fotos de fábrica: pontos achados em 3D e a silhueta. molde.js explica cada curva.
import * as M from './molde.js'; import { suave, mix } from './geo.js';
export const EIXO = { zd: 1.107, zt: -1.254, r: .280, xd: .694, xt: .694 };
export const PAR = {
  W: [[0.2, 0.66], [0.34, 0.732], [0.5, 0.78], [0.62, 0.796], [0.76, 0.795], [0.88, 0.775], [1, 0.74], [1.15, 0.681], [1.3, 0.628], [1.42, 0.596]],
  Pb: [[-1.9, -0.105], [-1.6, -0.042], [-1.2, -0.006], [-0.6, 0.002], [0, 0.007], [0.6, 0.008], [1.1, -0.012], [1.4, -0.048], [1.75, -0.121]],
  Pc: [[-1.7, -0.007], [-1.3, -0.009], [-0.8, -0.026], [-0.3, -0.057], [0.2, -0.065], [0.75, -0.073]],
  frente: [[0.4, 1.752], [0.58, 1.81], [0.7, 1.838], [0.8, 1.82]],
  frenteC: [[0.2, 1.745], [0.32, 1.776], [0.44, 1.788], [0.53, 1.788], [0.6, 1.800], [0.66, 1.826], [0.72, 1.818]],
  tampa: [[0.4, -1.812], [0.58, -1.846], [0.74, -1.859], [0.88, -1.844]],
  tampaC: [[0.24, -1.800], [0.36, -1.868], [0.48, -1.905], [0.57, -1.918], [0.63, -1.912], [0.668, -1.872]],
  vigia: [[0.86, -1.924], [0.98, -1.816], [1.12, -1.664], [1.26, -1.515], [1.4, -1.342]],
  capo: [[0.4, 1.092], [0.7, 1.073], [1, 1.024], [1.3, 0.947], [1.5, 0.87], [1.7, 0.776]],
  teto: [[-1.5, 1.41], [-1.1, 1.443], [-0.7, 1.459], [-0.3, 1.459], [0, 1.456], [0.2, 1.438]],
  brisa: [[0.88, 1.077], [1, 0.894], [1.14, 0.665], [1.28, 0.418], [1.42, 0.15]],
  k: { c2: 0.041, c4: -0.021, f2: 0.144, f4: -0.135, b2: 0.208, t2: 0.109, t4: 0.069, r2: 0.156, r4: 0.287, v2: 0.196, v4: 0.322, cf: 0.052, tb: 0.04, tv: 0.058, un: 0.04, rv: 0.05, r0: 0.045, cl: 0.05, fl: 0.148, rl: 0.095, bl: 0.05, tl: 0.08, vl: 0.06 },
  cinta: [.88, 1.00], zc: [.65, -1.55], arcos: { d: { z: 1.107, y: .350, r: .338 }, t: { z: -1.254, y: .335, r: .310 } }, labio: { h: .008, l: .032 },
};
export const PRESO = ['tb', 'un', 'r0', 'cl', 'bl', 'tl', 'vl', 'rv'];
// o para-choque preto sobe até embaixo do farol e, no meio, até o capô, com a grade dentro
export const CORTES = { choque: p => { const x = Math.abs(p[0]); return p[2] > 0 ? Math.max(p[1] - .652 - .060 * suave(.400, .312, x), PAR.arcos.d.z - p[2]) : Math.max(p[1] - mix(.600, .664, suave(-1.42, -1.72, p[2])), p[2] - PAR.arcos.t.z); } };
export const relevo = (x, y, z, choque) => {
  if (choque) return z > 1.4 && y < .56 ? .010 * suave(.548, .530, y) : z < -1.5 ? .004 * suave(.560, .545, y) : 0; let o = 0;
  if (x > .55) { const fora = suave(.34, .42, Math.min(Math.hypot(z - PAR.arcos.d.z, y - .35), Math.hypot(z - PAR.arcos.t.z, y - .335))); o += M.crista(y - .800, .0045, .060, .012) * suave(1.6, 1.2, z) - .012 * suave(.372, .350, y) * fora; } // ombro; a soleira entra embaixo das portas
  if (z > .75 && y > .65) o += .007 * suave(.012, -.022, x - .300 - (1.80 - z) * .26) * suave(.78, 1.05, z); // meio do capô
  if (z < -1.6 && y > .66) o += M.crista(y - .905, .003, .030, .008) * suave(.60, .55, x); // vinco da tampa
  return o; };
export const cria = P => M.forma(P, relevo); export default cria(PAR);
