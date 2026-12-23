// Ford EcoSport XLT 1.6 Flex 2009: a pele do carro. Medidas de fábrica: 4,24 m com o estepe, 1,98 m com os espelhos, 1,68 m com o rack, entre-eixos 2,49 m.
// Os números de PAR saem de cinco fotos do carro: pontos achados em 3D e a silhueta. molde.js explica cada curva.
import * as M from './molde.js'; import { suave, mix } from './geo.js';
export const EIXO = { zd: 1.250, zt: -1.246, r: .322, xd: .735, xt: .722 };
export const PAR = {
  W: [[0.25, 0.774], [0.4, 0.808], [0.55, 0.84], [0.7, 0.854], [0.85, 0.832], [1, 0.813], [1.1, 0.772], [1.25, 0.686], [1.4, 0.635], [1.55, 0.600]],
  Pb: [[-1.85, -0.141], [-1.6, -0.065], [-1.2, -0.016], [-0.6, 0.002], [0, 0.008], [0.6, 0.002], [1.2, -0.007], [1.5, -0.029], [1.8, -0.054]],
  Pc: [[-1.7, -0.036], [-1.3, -0.031], [-0.8, -0.021], [-0.3, -0.007], [0.2, -0.006], [0.8, 0.041]],
  frente: [[0.4, 2.021], [0.58, 2.075], [0.75, 2.079], [0.92, 1.996]],
  tampa: [[0.3, -1.794], [0.5, -1.868], [0.7, -1.894], [0.9, -1.879], [1.08, -1.871]],
  vigia: [[1.05, -1.884], [1.2, -1.815], [1.38, -1.717], [1.55, -1.615]],
  capo: [[0.4, 1.182], [0.8, 1.166], [1.1, 1.153], [1.4, 1.134], [1.7, 1.085], [1.9, 1.055]],
  teto: [[-1.6, 1.563], [-1.2, 1.589], [-0.7, 1.613], [-0.3, 1.62], [0.1, 1.593], [0.35, 1.534]],
  brisa: [[1.05, 1.19], [1.18, 0.956], [1.3, 0.747], [1.42, 0.553], [1.55, 0.329]],
  k: { c2: 0.065, c4: 0.147, f2: 0.272, f4: 0.394, b2: 0.182, t2: 0.078, t4: -0.10, r2: 0.079, r4: 0.042, v2: 0.129, v4: 0.137, cf: 0.202, tb: 0.04, tv: 0.046, un: 0.06, r0: 0.05, rv: 0.05, cl: 0.06, fl: 0.119, rl: 0.081, bl: 0.05, tl: 0.08, vl: 0.07 },
  cinta: [1.00, 1.10], zc: [.85, -1.65], arcos: { d: { z: 1.268, y: .380, r: .383 }, t: { z: -1.245, y: .380, r: .366 } }, labio: { h: .006, l: .036 },
};
export const PRESO = ['tb', 'un', 'r0', 'cl', 'bl', 'tl', 'vl', 'rv'];
// para-choques da cor do carro: não há peça preta à parte, só o degrau no relevo e a fresta (veja portas em ecosport.js)
export const CORTES = { choque: () => 1 };
export const MAC = [[-.110, .930], [-1.062, .950]]; // meio de cada maçaneta em z, y
const cova = (z, y, c) => suave(1.2, .4, Math.hypot((z - c[0]) / .075, (y - c[1] - .012) / .038));
export const topoT = x => mix(.640, .782, suave(.515, .555, x)); // altura do para-choque de trás: baixo no meio, onde a tampa desce
export const relevo = (x, y, z) => { let o = 0; const a = PAR.arcos, rd = Math.hypot(z - a.d.z, y - a.d.y), rt = Math.hypot(z - a.t.z, y - a.t.y);
  if (x > .55) { const faixa = suave(.738, .722, y) * suave(1.0, .85, z) * suave(-1.0, -.85, z), arco = Math.max(suave(.535, .505, rd), suave(.505, .475, rt)) * suave(.36, .50, y);
    o += .013 * Math.max(faixa * .55 * suave(.40, .46, y), arco) + M.crista(y - 1.010, .0030, .055, .012) * suave(1.5, 1.1, z) - .012 * (cova(z, y, MAC[0]) + cova(z, y, MAC[1])) + .005 * suave(.405, .390, y) * suave(.40, .46, Math.min(rd, rt)); } // faixa das portas, bojo dos arcos, ombro, covas, soleira
  if (z > 1.45) { const q = suave(1.50, 1.66, z); o += q * (.016 * suave(.796, .766, y) + .010 * suave(.356, .392, x) * suave(.796, .766, y) + .008 * suave(.490, .530, x) * suave(.782, .756, y)); } // degraus do para-choque da frente
  if (z > .9 && y > .9) o += .008 * suave(.92, 1.04, y) * suave(-.03, .03, x - .400 - (1.95 - z) * .10) * suave(1.0, 1.25, z) * suave(1.92, 1.80, z); // ombros do capô
  if (z < -1.42) o += .034 * suave(-1.42, -1.60, z) * suave(topoT(x) + .010, topoT(x) - .018, y) - .006 * suave(.585, .570, y) * suave(-1.6, -1.7, z); // para-choque de trás
  return o; };
export const cria = P => M.forma(P, relevo); export default cria(PAR);
