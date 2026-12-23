// Strada Working 2001, cabine simples: a pele do carro. Medidas de fábrica: 4,40 x 1,66 x 1,50 m, entre-eixos 2,72 m.
// Os números de PAR saem de quatro fotos de fábrica: pontos achados em 3D e a silhueta. molde.js explica cada curva; com tres = 1, `capo` também é a borda da caçamba.
import * as M from './molde.js'; import { suave, mix } from './geo.js';
export const EIXO = { zd: 1.42, zt: -1.298, r: .288, xd: .706, xt: .706 };
export const PAR = {
  W: [[0.2, 0.684], [0.34, 0.742], [0.5, 0.789], [0.62, 0.817], [0.76, 0.805], [0.88, 0.776], [1, 0.735], [1.15, 0.688], [1.3, 0.643], [1.42, 0.616]],
  Pb: [[-2.2, -0.103], [-1.8, -0.052], [-1.3, -0.015], [-0.6, 0.004], [0, 0.013], [0.7, 0.008], [1.3, -0.022], [1.7, -0.085], [2.1, -0.203]],
  Pc: [[-0.8, 0.003], [-0.4, 0.009], [0, -0.003], [0.5, -0.013], [1, -0.028]],
  frente: [[0.4, 2.086], [0.58, 2.127], [0.7, 2.138], [0.8, 2.113]],
  frenteC: [[0.2, 2.177], [0.32, 2.232], [0.44, 2.244], [0.58, 2.226]],
  tampa: [[0.4, -2.135], [0.6, -2.152], [0.8, -2.158], [1, -2.155]],
  tampaC: [[0.24, -2.150], [0.36, -2.196], [0.48, -2.210], [0.58, -2.205]],
  vigia: [[0.9, -0.46], [1.05, -0.44], [1.2, -0.4], [1.32, -0.35], [1.42, -0.29]],
  capo: [[-2.2, 0.995], [-1.5, 0.991], [-0.8, 0.99], [0.5, 1.012], [1, 1.045], [1.3, 1.004], [1.6, 0.929], [1.85, 0.849], [2.05, 0.783]],
  teto: [[-0.4, 1.403], [-0.1, 1.428], [0.15, 1.43], [0.4, 1.416], [0.6, 1.382]],
  brisa: [[0.88, 1.39], [1, 1.181], [1.14, 0.927], [1.28, 0.657], [1.42, 0.361]],
  k: { c2: -0.021, c4: 0.05, f2: 0.133, f4: 0.057, b2: 0.234, t2: 0.049, t4: -0.007, r2: 0.04, r4: 0.05, v2: 0.06, v4: 0.05, cf: 0.055, cr: 0.02, tb: 0.04, tv: 0.05, un: 0.04, rv: 0.05, r0: 0.045, cl: 0.05, fl: 0.221, rl: 0.05, bl: 0.05, tl: 0.08, vl: 0.06 },
  tres: 1, cinta: [.90, 1.02], zc: [.95, -2.0], arcos: { d: { z: 1.42, y: .285, r: .345 }, t: { z: -1.298, y: .285, r: .338 } }, labio: { h: .006, l: .040 },
};
export const PRESO = ['c4', 'r2', 'r4', 'cr', 'tb', 'un', 'r0', 'cl', 'rl', 'bl', 'tl', 'vl', 'rv'];
// para-choques, alargadores dos arcos e soleira são de plástico preto e saem um dedo da lata
const abre = (p, a, r) => p[1] < a.y - .02 ? 1 : Math.hypot(p[2] - a.z, p[1] - a.y - .012) - r;
export const CORTES = { choque: p => { const d = PAR.arcos.d, t = PAR.arcos.t, x = Math.abs(p[0]); return Math.min(Math.max(p[1] - (p[2] > 0 ? .670 : .622), Math.min(d.z - p[2], p[2] - t.z)), x < .5 ? 1 : Math.min(abre(p, d, .455), abre(p, t, .420)), p[1] - .375); } };
export const cria = P => M.forma(P, (...a) => relevo(...a)); const inteira = cria(PAR);
// caçamba: vão livre por dentro e caixas de roda
export const CACAMBA = { x: .675, z0: -2.105, z1: -.505, y: .560 }, RODA_CX = { x: .530, h: .205, l: .440 };
const bloco = (p, c, h, r) => { const q = [0, 1, 2].map(i => Math.abs(p[i] - c[i]) - h[i] + r); return Math.hypot(...q.map(a => Math.max(a, 0))) + Math.min(Math.max(...q), 0) - r; };
export const fecha = z => .92 * suave(-1.3, -1.6, z) * Math.max(0, -inteira.Pb(z)); // a caçamba acompanha a planta, que fecha para trás
export const vao = p => { const C = CACAMBA, a = [Math.abs(p[0]) + fecha(p[2]), p[1], p[2]], v = bloco(a, [0, C.y + .6, (C.z0 + C.z1) / 2], [C.x, .6, (C.z1 - C.z0) / 2], .030), c = bloco(a, [RODA_CX.x + .3, C.y, EIXO.zt], [.3, RODA_CX.h, RODA_CX.l], .06); return M.smax(v, -c, .03); };
export const relevo = (x, y, z, choque) => {
  if (choque) return 0; let o = 0;
  if (x > .55) o += M.crista(y - .800, .0045, .060, .012) * suave(2.0, 1.5, z) * suave(-2.1, -1.9, z); // ombro que corre do farol à lanterna
  if (z > 1.0 && y > .65) o += .008 * suave(.012, -.022, x - .262 - (2.10 - z) * .24) * suave(1.02, 1.3, z); // meio do capô, que desce até a grade
  if (z < -2.0 && y > .60) o -= .006 * suave(.605, .575, x) * suave(.925, .905, y) * suave(.640, .662, y); // rebaixo da tampa
  return o; };
export default { ...inteira, cheia: inteira.pele, pele: (p, ch) => M.smax(inteira.pele(p, ch), -vao(p), .016) };
