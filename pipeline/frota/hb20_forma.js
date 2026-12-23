// Hyundai HB20 1.0 Comfort 2013, cinco portas: a pele do carro. Medidas de fábrica: 3,90 x 1,68 x 1,47 m, entre-eixos 2,50 m.
// Os números de PAR saem de cinco fotos do carro: pontos achados em 3D e a silhueta. molde.js explica cada curva.
import * as M from './molde.js'; import { suave } from './geo.js';
export const EIXO = { zd: 1.235, zt: -1.265, r: .298, xd: .728, xt: .720 };
export const MAC = [[-.131, .912], [-.955, .910]]; // meio de cada maçaneta em z, y
export const PAR = {
  W: [[0.2, 0.775], [0.34, 0.806], [0.5, 0.818], [0.64, 0.813], [0.78, 0.804], [0.9, 0.798], [1, 0.776], [1.15, 0.718], [1.3, 0.658], [1.42, 0.632]],
  Pb: [[-1.85, -0.17], [-1.6, -0.075], [-1.2, -0.018], [-0.6, -0.002], [0, 0.008], [0.6, 0.012], [1.2, 0.02], [1.5, 0.03], [1.8, 0.03]],
  Pc: [[-1.7, -0.17], [-1.3, -0.09], [-0.8, -0.066], [-0.3, -0.051], [0.2, -0.01], [0.8, 0.008]],
  frente: [[0.4, 2.083], [0.55, 2.069], [0.68, 2.042], [0.8, 1.982]],
  tampa: [[0.25, -1.77], [0.4, -1.814], [0.55, -1.82], [0.7, -1.787], [0.85, -1.746], [0.95, -1.711]],
  vigia: [[0.95, -1.904], [1.05, -1.755], [1.2, -1.579], [1.35, -1.406]],
  capo: [[0.4, 1.01], [0.8, 1.029], [1.1, 1.011], [1.4, 0.976], [1.7, 0.877], [1.9, 0.812]],
  teto: [[-1.5, 1.306], [-1.1, 1.409], [-0.7, 1.458], [-0.3, 1.471], [0.1, 1.447], [0.35, 1.391]],
  brisa: [[0.95, 1.228], [1.05, 1.058], [1.18, 0.825], [1.3, 0.576], [1.42, 0.316]],
  k: { c2: -0.059, c4: 0.088, f2: 0.378, f4: -0.008, b2: 0.048, t2: 0.046, t4: -0.161, r2: 0.131, r4: 0.167, v2: 0.37, v4: 0.532, cf: 0.09, tb: 0.04, tv: 0.052, un: 0.06, r0: 0.05, rv: 0.05, cl: 0.06, fl: 0.403, rl: 0.079, bl: 0.05, tl: 0.08, vl: 0.07 },
  cinta: [.92, 1.03], zc: [.85, -1.55], arcos: { d: { z: 1.235, y: .310, r: .343 }, t: { z: -1.265, y: .310, r: .343 } }, labio: { h: .008, l: .036 },
};
export const PRESO = ['tb', 'un', 'r0', 'cl', 'bl', 'tl', 'vl', 'rv'];
// para-choques da cor do carro: não há peça preta, só a fresta (veja portas em hb20.js)
export const CORTES = { choque: () => 1 };
// linha funda que nasce embaixo da maçaneta de trás, desce e corre pelo pé das portas
export const FUNDA = M.poli([[-1.06, 1.20], [-1.00, .86], [-.91, .709], [-.857, .569], [-.768, .477], [-.62, .450], [-.316, .445], [.10, .448], [.60, .455], [1.40, .46], [1.40, 1.20]], .020);
const cova = (z, y, c) => suave(1.15, .45, Math.hypot((z - c[0]) / .088, (y - c[1]) / .044));
export const relevo = (x, y, z) => { let o = 0;
  if (x > .55) { const fora = suave(.35, .43, Math.min(Math.hypot(z - PAR.arcos.d.z, y - .31), Math.hypot(z - PAR.arcos.t.z, y - .31)));
    o += M.crista(y - .957 - .030 * suave(.2, 1.1, z), .0065, .055, .010) * suave(1.35, .9, z) * suave(-1.45, -1.15, z); // vinco do ombro, da lanterna ao farol
    if (z > -1.1 && z < .78 && y < .85) { const d = -FUNDA(z, y); o -= .010 * suave(-.016, .018, d) * suave(.24, .05, d) * suave(.82, .68, y) * suave(.76, .30, z); }
    o += .006 * suave(.330, .300, y) * fora - .013 * (cova(z, y, MAC[0]) + cova(z, y, MAC[1])); } // soleira para fora; covas das maçanetas
  if (z > .95 && y > .60) o += .010 * suave(.62, .76, y) * suave(-.030, .030, x - .330 - (1.95 - z) * .22) * suave(.98, 1.25, z) * suave(2.0, 1.85, z); // o capô sobe dos lados, na linha do farol
  if (z < -1.5) o += .007 * suave(.655, .640, y - .03 * (x / .45) ** 2) * suave(.60, .48, y) + M.crista(y - .790, .004, .040, .010) * suave(.55, .40, x); // degrau do para-choque e vinco da tampa
  return o; };
export const cria = P => M.forma(P, relevo); export default cria(PAR);
