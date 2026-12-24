// Fiat 147 L 1979, três portas: a pele do carro. Medidas de fábrica: 3,63 x 1,54 x 1,35 m, entre-eixos 2,225 m.
// Os números de PAR saem de cinco fotos de fábrica: pontos achados em 3D e a silhueta. molde.js explica cada curva.
import * as M from './molde.js'; import { suave, mix } from './geo.js';
export const EIXO = { zd: 1.010, zt: -1.215, r: .275, xd: .640, xt: .640 };
export const PAR = {
  W: [[0.2, 0.648], [0.34, 0.686], [0.5, 0.706], [0.62, 0.729], [0.76, 0.712], [0.86, 0.67], [0.96, 0.65], [1.08, 0.632], [1.2, 0.608], [1.32, 0.578]],
  Pb: [[-1.8, -0.063], [-1.5, -0.024], [-1.1, -0.01], [-0.6, -0.015], [0, 0.013], [0.6, 0.007], [1.1, -0.026], [1.4, -0.038], [1.7, -0.055]],
  Pc: [[-1.6, -0.008], [-1.2, -0.032], [-0.7, -0.038], [-0.2, -0.034], [0.2, -0.033], [0.6, 0.01]],
  frente: [[0.35, 1.6], [0.5, 1.644], [0.65, 1.675], [0.8, 1.699]],
  tampa: [[0.35, -1.699], [0.5, -1.742], [0.65, -1.755], [0.78, -1.744]],
  vigia: [[0.78, -1.797], [0.9, -1.624], [1.02, -1.452], [1.14, -1.286], [1.26, -1.109]],
  capo: [[0.4, 0.943], [0.7, 0.921], [1, 0.903], [1.3, 0.875], [1.5, 0.865], [1.65, 0.85]],
  teto: [[-1.1, 1.35], [-0.8, 1.334], [-0.5, 1.342], [-0.1, 1.353], [0.2, 1.312], [0.4, 1.292]],
  brisa: [[0.82, 0.69], [0.94, 0.571], [1.06, 0.451], [1.18, 0.324], [1.3, 0.19]],
  k: { c2: 0.042, c4: 0.05, f2: 0.151, f4: -0.062, b2: 0.122, t2: 0.008, t4: 0.101, r2: 0.004, r4: -0.119, v2: 0.078, v4: 0.159, cf: 0.048, tb: 0.04, tv: 0.05, un: 0.03, rv: 0.04, r0: 0.045, cl: 0.097, fl: 0.14, rl: 0.139, bl: 0.05, tl: 0.07, vl: 0.05 },
  cinta: [.82, .93], zc: [.55, -1.45], arcos: { d: { z: 1.005, y: .325, r: .330 }, t: { z: -1.220, y: .325, r: .305 } }, labio: { h: .016, l: .042 },
};
export const PRESO = ['tb', 'un', 'r0', 'bl', 'tl', 'vl', 'rv'];
// os para-choques são barras soltas: a lata desce inteira até embaixo
export const CORTES = { choque: () => 1 };
export const relevo = (x, y, z) => {
  let o = 0; if (x > .5) { const fora = suave(.35, .42, Math.min(Math.hypot(z - PAR.arcos.d.z, y - .325), Math.hypot(z - PAR.arcos.t.z, y - .325)));
    o += M.crista(y - .748, .0055, .050, .007) - .010 * suave(.338, .322, y) * fora * suave(.70, .60, z) * suave(-.98, -.90, z); } // ombro e soleira
  if (z > .8 && y > .70) o += .005 * suave(.505, .475, x) * suave(1.62, 1.40, z) * suave(.80, .95, z); // capô com o meio alto
  if (z < -1.6 && y < .735) o -= .005 * suave(.735, .727, y) * suave(.60, .58, x); return o; };
export const cria = P => M.forma(P, relevo); export default cria(PAR);
