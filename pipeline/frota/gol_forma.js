import { spline, clamp, smoothstep, mix, implicit } from './geo.js';
export const AXLE = { zd: 1.04, zt: -1.43, r: .29, xd: .690, xt: .690 };
export const ARCH = { d: { z: 1.045, y: .292, r: .352 }, t: { z: -1.43, y: .302, r: .335 } };
const fn = (...P) => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
const sideOf = fn([.20, .738], [.32, .785], [.44, .811], [.56, .8215], [.68, .820], [.80, .806], [.88, .785], [.95, .752], [1.05, .708], [1.18, .651], [1.31, .592], [1.42, .538]);
const plan = fn([-1.9, -.115], [-1.65, -.066], [-1.4, -.034], [-1.05, -.010], [-.6, 0], [.0, .001], [.6, 0], [1.0, -.003], [1.3, -.010], [1.55, -.026], [1.75, -.048], [1.9, -.075]);
const front = fn([.20, 1.770], [.30, 1.828], [.40, 1.866], [.50, 1.880], [.60, 1.870], [.68, 1.846], [.75, 1.815], [.80, 1.785]);
export const STEP = .462; const frontC = fn([.20, 1.782], [.27, 1.826], [.35, 1.852], [.44, 1.862], [.52, 1.866], [.590, 1.866], [.622, 1.856], [.645, 1.836]);
const rear = fn([.20, -1.80], [.32, -1.842], [.45, -1.862], [.58, -1.856], [.66, -1.828], [.76, -1.812], [.86, -1.800], [.93, -1.782], [.99, -1.738], [1.06, -1.642], [1.16, -1.495], [1.27, -1.330], [1.35, -1.207], [1.44, -1.07]);
const hood = fn([.3, .985], [.7, .992], [.95, .992], [1.15, .974], [1.35, .938], [1.52, .899], [1.66, .862], [1.78, .826], [1.90, .784]);
const roof = fn([-1.45, 1.285], [-1.25, 1.336], [-1.0, 1.375], [-.7, 1.400], [-.3, 1.411], [.0, 1.409], [.2, 1.401], [.36, 1.386], [.55, 1.358]);
const windshield = fn([.88, 1.225], [.97, 1.058], [1.08, .868], [1.20, .660], [1.30, .478], [1.38, .322], [1.46, .16]);
const slopeFactor = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export const setbackWindshield = x => .60 * x * x, setbackFront = x => .12 * x * x + .23 * x ** 4, setbackRear = x => .12 * x * x + .22 * x ** 4;
export const LINE = .630;
export const creaseLineX = z => mix(.535, .400, smoothstep(.95, 1.80, z));
function skin(p, bumper) {
  const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x;
  const cab = smoothstep(.93, 1.12, y), L = x - (sideOf(y) + plan(z) - cab * .045 * smoothstep(-.5, -1.5, z) - cab * .012 * smoothstep(.0, .7, z));
  const creaseLine = .011 * smoothstep(.026, -.008, x - creaseLineX(z)) * smoothstep(1.88, 1.72, z) * smoothstep(.95, 1.10, z);
  const C = (y - creaseLine - (hood(z) - .055 * x2 - .075 * x2 * x2)) * .97, F = (z - ((bumper ? frontC : front)(y) - setbackFront(x))) * .97, bottom = smax(C, F, .075);
  const T = y - (roof(z) - .10 * x2), B = (z - (windshield(y) - setbackWindshield(x))) * slopeFactor(windshield, y), above = smax(smax(T, B, .085), .84 - y, .02);
  const R = ((rear(y) + setbackRear(x)) - z) * slopeFactor(rear, y);
  let f = smax(smin(bottom, above, .045), R, mix(.10, .075, cab)); f = smax(f, L, mix(.125, .13, smoothstep(.90, 1.15, y)));
  if (bumper) f -= .013 * (smoothstep(1.18, 1.30, z) + smoothstep(-1.55, -1.68, z)) + .022 * smoothstep(-1.70, -1.80, z) - .009 * smoothstep(STEP + .004, STEP - .020, y) * smoothstep(1.12, 1.30, z);
  if (x > .55) { for (const a of [ARCH.d, ARCH.t]) { const d = Math.hypot(z - a.z, y - a.y) - a.r; f -= .009 * Math.exp(-((d / .038) ** 2)) * smoothstep(.55, .70, x); } f -= .010 * smoothstep(.365, .305, y) * smoothstep(-1.10, -1.02, z) * smoothstep(.70, .62, z); }
  return f;
}
export const S = implicit(p => skin(p, 0)), SC = implicit(p => skin(p, 1)), SR = implicit(p => skin(p, p[1] < LINE));
