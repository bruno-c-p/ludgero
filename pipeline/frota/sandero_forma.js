import { spline, smoothstep, mix, implicit } from './geo.js';
export const AXLE = { zd: 1.036, zt: -1.553, r: .318, xd: .742, xt: .738 };
export const ARCH = { d: { z: 1.046, y: .361, r: .373 }, t: { z: -1.555, y: .385, r: .377 } }, ABA = .086;
export const PAR = {
  W: [[0.22, 0.797], [0.34, 0.813], [0.5, 0.836], [0.64, 0.847], [0.76, 0.847], [0.86, 0.838], [0.94, 0.824], [1.03, 0.791], [1.16, 0.748], [1.3, 0.704], [1.45, 0.654], [1.58, 0.621]],
  Pb: [[-2.2, -0.110], [-1.85, -0.050], [-1.5, -0.011], [-1.1, 0.006], [-0.5, 0.017], [0.1, 0.012], [0.6, 0.001], [1, -0.005], [1.3, -0.030], [1.55, -0.070], [1.8, -0.125]],
  Pc: [[-2.1, -0.050], [-1.8, -0.018], [-1.4, -0.001], [-1, 0.002], [-0.4, 0.005], [0.1, 0.004], [0.5, 0.006], [0.9, 0.003]],
  frente: [[0.25, 1.759], [0.38, 1.802], [0.5, 1.826], [0.6, 1.830], [0.7, 1.795], [0.8, 1.739], [0.9, 1.648]],
  tampa: [[0.3, -2.160], [0.5, -2.181], [0.7, -2.181], [0.85, -2.175], [0.98, -2.178], [1.1, -2.171]],
  vigia: [[1, -2.260], [1.1, -2.154], [1.22, -2.039], [1.34, -1.909], [1.46, -1.749], [1.56, -1.597]],
  capo: [[0.5, 1.138], [0.8, 1.113], [1, 1.069], [1.2, 1.030], [1.36, 0.994], [1.5, 0.958], [1.62, 0.920], [1.75, 0.859]],
  teto: [[-1.9, 1.527], [-1.6, 1.561], [-1.25, 1.582], [-0.85, 1.592], [-0.5, 1.587], [-0.2, 1.552], [0.1, 1.497]],
  brisa: [[0.95, 0.980], [1.06, 0.802], [1.18, 0.621], [1.3, 0.431], [1.42, 0.236], [1.54, -0.000]],
  k: { c2: 0.092, c4: 0.083, f2: 0.176, f4: 0.056, b2: 0.274, t2: 0.126, t4: -0.109, r2: 0.241, r4: -0.008, v2: 0.160, v4: 0.341, bp: 0.045, cl: 0.064, fl: 0.344, bl: 0.078, tl: 0.086, vl: 0.072, rl: 0.060, cf: 0.106, tb: 0.069, tv: 0.069 },
};
export const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
const fn = P => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
const slopeFactor = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export const creaseLineX = z => .300 - (z - .975) * .45;
const crease = (d, h, l, e = .004) => h * Math.exp(-(Math.sqrt(d * d + e * e) - e) / l);
export const DOOR_HANDLE = [[-.289, .893], [-1.233, .939]];
export const flap = z => mix(.60, .705, smoothstep(1.60, 1.32, z));
const borderF = x => mix(.566, .395, smoothstep(.46, .76, x)), borderT = x => mix(.662, .538, smoothstep(.49, .67, x));
const ring = (p, a) => (p[1] > a.y ? Math.hypot(p[2] - a.z, p[1] - a.y) : Math.abs(p[2] - a.z)) - a.r - ABA;
export function plastic(p) {
  const x = Math.abs(p[0]); let f = Math.min(Math.max(p[1] - borderF(x), 1.30 - p[2]), Math.max(p[1] - borderT(x), p[2] + 1.80));
  if (x > .5) f = smin(smin(smin(f, ring(p, ARCH.d), .05), ring(p, ARCH.t), .05), Math.max(p[1] - .372, p[2] - ARCH.d.z, ARCH.t.z - p[2]), .05); return f;
}
export const edgingT = x => .742 + .094 * smoothstep(.45, .575, x);
export function create(P) {
  const W = fn(P.W), Pb = fn(P.Pb), Pc = fn(P.Pc), front = fn(P.frente), lid = fn(P.tampa), rearWindow = fn(P.vigia), hood = fn(P.capo), roof = fn(P.teto), windshield = fn(P.brisa), k = P.k;
  const setbackWindshield = x => k.b2 * x * x, setbackRear = x => k.r2 * x * x + k.r4 * x ** 4, setbackRearWindow = x => k.v2 * x * x + k.v4 * x ** 4;
  const skin = (p, shell) => {
    const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x, cab = smoothstep(.97, 1.12, y);
    const L = (x - W(y) - mix(Pb(z), Pc(z), cab)) * mix(1, .95, cab);
    const creaseLine = .007 * smoothstep(.018, -.010, x - creaseLineX(z)) * smoothstep(1.42, 1.22, z) * smoothstep(.80, .95, z) + (z > 1.2 ? crease(x - flap(z), .0035, .045) * smoothstep(1.24, 1.36, z) : 0);
    const C = (y - creaseLine - hood(z) + k.c2 * x2 + k.c4 * x2 * x2) * slopeFactor(hood, z), F = (z - front(y) + k.f2 * x2 + k.f4 * x2 * x2) * slopeFactor(front, y) - crease(y - .585 - .175 * x2 - .17 * x2 * x2, .006, .030);
    const T = y - roof(z) + k.t2 * x2 + k.t4 * x2 * x2, B = (z - windshield(y) + setbackWindshield(x)) * slopeFactor(windshield, y);
    const jump = k.bp * mix(1, .45, smoothstep(.50, .80, x)) * smoothstep(.018, -.040, y - edgingT(x)), R = smax((lid(y) + setbackRear(x) - jump - z) * slopeFactor(lid, y), (rearWindow(y) + setbackRearWindow(x) - z) * slopeFactor(rearWindow, y), mix(.030, .10, smoothstep(.52, .66, x)));
    const above = smax(smax(T, B, k.tb), .92 - y, .02); let f = smin(smax(C, F, k.cf), above, .040); f = smax(f, R, mix(.05, k.tv, cab));
    const top = smoothstep(1.0, 1.14, y), kb = mix(mix(k.cl, k.fl, smoothstep(1.15, 1.55, z)), k.rl, smoothstep(-1.2, -1.7, z)), kc = mix(mix(k.bl, k.tl, smoothstep(.15, -.30, z)), k.vl, smoothstep(-1.45, -1.75, z));
    f = smax(f, L, mix(kb, kc, top));
    if (x > .5) for (const a of [ARCH.d, ARCH.t]) { const d = Math.hypot(z - a.z, y - a.y) - a.r; f -= .010 * Math.exp(-(((d - .05) / .10) ** 2)) * smoothstep(.5, .68, x); }
    if (x > .7 && z < 0 && z > -1.5) for (const [a, b] of DOOR_HANDLE) { const u = (z - a) / .060, v = (y - b + .020) / .030, d = u * u + v * v; if (d < 6) f += .011 * Math.exp(-d * d); }
    if (shell) { f -= .013; if (x > .5) for (const a of [ARCH.d, ARCH.t]) { const d = Math.hypot(z - a.z, y - a.y) - a.r; f -= .006 * smoothstep(ABA, 0, d) * smoothstep(.5, .68, x) * smoothstep(.25, .34, y); } }
    return f;
  };
  return { skin, setbackWindshield, setbackRear, setbackRearWindow, frente: front, tampa: lid, vigia: rearWindow, capo: hood, teto: roof, brisa: windshield, W };
}
const { skin, ...R } = create(PAR); export const { setbackWindshield, setbackRear, setbackRearWindow } = R;
export const S = implicit(p => skin(p, 0)), SC = implicit(p => skin(p, 1)), SR = implicit(p => skin(p, plastic(p) < 0));
