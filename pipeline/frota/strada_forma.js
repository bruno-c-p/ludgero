import * as M from './molde.js'; import { smoothstep, mix } from './geo.js';
export const AXLE = { zd: 1.42, zt: -1.298, r: .288, xd: .706, xt: .706 };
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
  three: 1, beltline: [.90, 1.02], zc: [.95, -2.0], arches: { d: { z: 1.42, y: .285, r: .345 }, t: { z: -1.298, y: .285, r: .338 } }, lipEdge: { h: .006, l: .040 },
};
export const FIXED = ['c4', 'r2', 'r4', 'cr', 'tb', 'un', 'r0', 'cl', 'rl', 'bl', 'tl', 'vl', 'rv'];
const opens = (p, a, r) => p[1] < a.y - .02 ? 1 : Math.hypot(p[2] - a.z, p[1] - a.y - .012) - r;
export const CUTS = { bumper: p => { const d = PAR.arches.d, t = PAR.arches.t, x = Math.abs(p[0]); return Math.min(Math.max(p[1] - (p[2] > 0 ? .670 : .622), Math.min(d.z - p[2], p[2] - t.z)), x < .5 ? 1 : Math.min(opens(p, d, .455), opens(p, t, .420)), p[1] - .375); } };
export const create = P => M.shape(P, (...a) => relief(...a)); const whole = create(PAR);
export const TRUCK_BED = { x: .675, z0: -2.105, z1: -.505, y: .560 }, WHEEL_BOX = { x: .530, h: .205, l: .440 };
const block = (p, c, h, r) => { const q = [0, 1, 2].map(i => Math.abs(p[i] - c[i]) - h[i] + r); return Math.hypot(...q.map(a => Math.max(a, 0))) + Math.min(Math.max(...q), 0) - r; };
export const closeShape = z => .92 * smoothstep(-1.3, -1.6, z) * Math.max(0, -whole.Pb(z));
export const gap = p => { const C = TRUCK_BED, a = [Math.abs(p[0]) + closeShape(p[2]), p[1], p[2]], v = block(a, [0, C.y + .6, (C.z0 + C.z1) / 2], [C.x, .6, (C.z1 - C.z0) / 2], .030), c = block(a, [WHEEL_BOX.x + .3, C.y, AXLE.zt], [.3, WHEEL_BOX.h, WHEEL_BOX.l], .06); return M.smax(v, -c, .03); };
export const relief = (x, y, z, bumper) => {
  if (bumper) return 0; let o = 0;
  if (x > .55) o += M.crease(y - .800, .0045, .060, .012) * smoothstep(2.0, 1.5, z) * smoothstep(-2.1, -1.9, z);
  if (z > 1.0 && y > .65) o += .008 * smoothstep(.012, -.022, x - .262 - (2.10 - z) * .24) * smoothstep(1.02, 1.3, z);
  if (z < -2.0 && y > .60) o -= .006 * smoothstep(.605, .575, x) * smoothstep(.925, .905, y) * smoothstep(.640, .662, y);
  return o; };
export default { ...whole, full: whole.skin, skin: (p, ch) => M.smax(whole.skin(p, ch), -gap(p), .016) };
