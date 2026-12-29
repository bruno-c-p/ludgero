import { smoothstep, mix, implicit, roundedPolygon } from './geo.js'; import { smax, smin, fn } from './quadrado_forma.js';
export const AXLE = { zd: 1.20, zt: -1.20, r: .325, xd: .700, xt: .702 }, BOX = [[-.95, .30, -2.24], [.95, 2.04, 2.24]];
export const ARCH = [{ z: 1.20, y: .325, r: .440, P: [[1.590, .30], [1.572, .43], [1.515, .575], [1.452, .682], [1.388, .737], [1.300, .755], [1.060, .753], [.985, .722], [.915, .632], [.862, .53], [.815, .43], [.800, .30]] }, { z: -1.20, y: .325, r: .470, P: [[-.715, .30], [-.735, .43], [-.798, .562], [-.852, .610], [-.920, .622], [-1.440, .620], [-1.505, .597], [-1.560, .535], [-1.635, .43], [-1.650, .30]] }];
export const PAR = {
  W: [[.40, .856], [.59, .864], [.75, .867], [.90, .868], [1.06, .863], [1.19, .855], [1.27, .845], [1.375, .823], [1.53, .788], [1.66, .753], [1.76, .720]],
  P: [[2.1, -.080], [1.9, -.050], [1.6, -.020], [1.2, -.002], [0, .002], [-1.0, -.006], [-1.6, -.028], [-2.1, -.060]],
  frente: [[.38, 2.085], [.60, 2.115], [.80, 2.128], [1.0, 2.128], [1.13, 2.112], [1.20, 2.085], [1.26, 2.050]],
  capo: [[2.10, 1.238], [2.0, 1.262], [1.90, 1.285]],
  brisa: [[1.26, 1.931], [1.36, 1.881], [1.54, 1.801], [1.67, 1.736], [1.745, 1.695], [1.80, 1.668]],
  tras: [[.42, -2.140], [.77, -2.128], [.92, -2.115], [1.20, -2.090], [1.36, -2.055], [1.545, -2.002], [1.73, -1.935]],
  teto: [[1.70, 1.815], [1.62, 1.836], [1.54, 1.850], [1.36, 1.880], [1.15, 1.906], [.76, 1.936], [.24, 1.950], [-.28, 1.957], [-1.07, 1.957], [-1.75, 1.952]],
  Wt: [[1.74, .712], [1.80, .690], [1.86, .672], [1.95, .640]], Pt: [[1.7, -.055], [1.6, -.040], [1.2, -.012], [.6, 0], [-1.2, -.010], [-1.9, -.055]],
  rearT: [[1.74, -1.985], [1.80, -1.962], [1.86, -1.930], [1.95, -1.870]],
  k: { f2: .030, f4: .040, b2: .230, r2: .020, r4: .050, t2: .020, edgeCorner: .26, edgeCornerT: .19, column: .13, columnT: .16, capo: .050, base: .030, teto: .13 },
};
for (const a of ARCH) a.f = (f => p => f(p[2], p[1]))(roundedPolygon(a.P, .03));
const slopeFactor = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
const stamp = roundedPolygon([[.02, 1.212], [.438, 1.213], [.623, 1.195], [.677, 1.146], [.69, 1.018], [.691, .862], [.666, .763], [.58, .699], [.389, .685], [.02, .685]], .03), plate = roundedPolygon([[-.234, .859], [.234, .859], [.307, .845], [.314, .661], [-.314, .661], [-.307, .845]], .02);
export const HEADLIGHT = [.545, .848];
const panels = [[1.56, .62], [.68, -.36], [-.52, -1.56]];
const panel = p => { const f = panels.map(([a, b]) => Math.max(p[2] - a, b - p[2])), k = Math.min(...f), y0 = 1.795, y1 = 1.875; return smax(k, Math.max(y0 - p[1], p[1] - y1), .03); };
export const recessed = p => p[1] < 1.76 || Math.abs(p[0]) < .5 ? 1 : Math.abs(panel(p));
export const gutter = z => 1.742 - .010 * smoothstep(1.0, 1.7, z);
export function create(P, smooth = 0) {
  const W = fn(P.W), Pb = fn(P.P), front = fn(P.frente), hood = fn(P.capo), windshield = fn(P.brisa), rear = fn(P.tras), roof = fn(P.teto), Wt = fn(P.Wt), Pt = fn(P.Pt), rearT = fn(P.rearT), k = P.k, arches = ARCH.map(a => roundedPolygon(a.P, .03));
  const skin = p => {
    const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x, cg = gutter(z), top = smoothstep(1.22, 1.32, y);
    let L = (x - W(y) - Pb(z)) * mix(1, .955, top);
    L -= .010 * smoothstep(-1.50, -1.72, z) * smoothstep(1.27, 1.34, y) * smoothstep(1.73, 1.62, y);
    const fr = (z - front(y) + k.f2 * x2 + k.f4 * x2 * x2) * slopeFactor(front, y), cp = y - hood(z) + .02 * x2, br = (z - windshield(y) + k.b2 * x2) * slopeFactor(windshield, y), R = (rear(y) + k.r2 * x2 + k.r4 * x2 * x2 - z) * slopeFactor(rear, y);
    let nose = smax(fr, cp, k.capo), f = smin(nose, smax(br, 1.20 - y, .02), k.base);
    f = smax(f, L, mix(k.edgeCorner, k.column, top)); f = smax(f, R, k.edgeCornerT * mix(1, .8, top));
    if (smooth) return smax(f + .035 * smoothstep(1.70, 1.79, y), (y - roof(z) + k.t2 * x2) * slopeFactor(roof, z) + .01, k.teto);
    { const d = (y - 1.222) / .010, e = smoothstep(1.95, 1.2, z); f += .0065 * Math.exp(-d * d) * (1 - .55 * e * smoothstep(-1.4, .6, z)); const b = (y - 1.252) / .020; f -= .010 * Math.exp(-b * b) * smoothstep(-1.30, -1.70, z); }
    f = smax(f, y - cg, .010); { const d = (y - cg + .008) / .008; f -= .012 * Math.exp(-d * d) * smoothstep(1.68, 1.55, z); }
    const re = y > 1.75 ? smoothstep(.010, -.010, panel(p)) : 0;
    const tp = (y - roof(z) + k.t2 * x2) * slopeFactor(roof, z), tl = x - Wt(y) - Pt(z) + .011 * re, tt = rearT(y) + .03 * x2 + .05 * x2 * x2 - z;
    let c = smax(smax(smax(tp, tl, k.teto), br, mix(.05, k.column, smoothstep(.45, .70, x))), tt, k.columnT); c = smax(c, cg - .05 - y, .01); f = smin(f, c, .010);
    if (x > .6 && y < .9) for (const a of arches) { const d = a(z, y); if (d < .09) f -= .011 * smoothstep(.062, .046, d) * smoothstep(.40, .50, y); }
    if (z > 1.8 && y < 1.3) { f += .007 * smoothstep(.014, -.014, stamp(Math.max(x, .06), y)); const d = Math.hypot(x - HEADLIGHT[0], y - HEADLIGHT[1]); f -= .016 * smoothstep(.165, .128, d); }
    if (z < -1.9 && y < 1.0) f += .016 * smoothstep(.022, -.012, plate(p[0], y));
    return f;
  };
  return { skin, W, frente: front, capo: hood, brisa: windshield, tras: rear, teto: roof };
}
export const S = implicit(p => M.skin(p)); const M = create(PAR);
export const SF = implicit(p => MF.skin(p)); const MF = create(PAR, 1);
