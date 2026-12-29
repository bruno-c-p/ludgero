import { spline, smoothstep, mix, implicit, roundedPolygon, M4 } from './geo.js';
export const AXLE = { zd: 1.24, zt: -1.40, r: .316, xd: .768, xt: .768 };
export const ARCH = { d: { z: 1.243, y: .318, r: .356 }, t: { z: -1.405, y: .322, r: .358 } };
const fn = (...P) => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
const sideOf = fn([.20, .846], [.32, .868], [.44, .884], [.56, .893], [.68, .897], [.78, .895], [.88, .882], [.96, .855], [1.04, .816], [1.16, .752], [1.28, .688], [1.40, .622], [1.48, .575]);
const plan = fn([-2.2, -.190], [-1.9, -.105], [-1.6, -.045], [-1.2, -.010], [-.7, 0], [.0, .001], [.6, -.001], [1.0, -.010], [1.3, -.020], [1.6, -.032], [1.85, -.064], [2.1, -.118]);
const front = fn([.18, 2.040], [.26, 2.092], [.36, 2.118], [.48, 2.126], [.58, 2.118], [.66, 2.092], [.73, 2.050], [.79, 1.985]);
const rear = fn([.20, -2.090], [.32, -2.115], [.50, -2.120], [.70, -2.122], [.84, -2.130], [.93, -2.128], [.99, -2.106], [1.03, -2.068], [1.08, -1.990], [1.19, -1.765], [1.31, -1.510], [1.40, -1.315], [1.48, -1.13]);
const hood = fn([.9, 1.035], [1.05, 1.013], [1.17, .990], [1.38, .950], [1.59, .904], [1.80, .848], [1.92, .803], [2.02, .752], [2.12, .686]);
const roof = fn([-1.62, 1.345], [-1.45, 1.384], [-1.257, 1.424], [-1.046, 1.466], [-.835, 1.488], [-.624, 1.496], [-.413, 1.495], [-.203, 1.486], [.0, 1.470], [.166, 1.448], [.30, 1.420]);
const windshield = fn([.90, 1.255], [1.00, 1.055], [1.10, .855], [1.21, .643], [1.32, .432], [1.42, .230], [1.50, .06]);
const slopeFactor = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export const setbackWindshield = x => .27 * x * x, setbackFront = x => .30 * x * x + .42 * x ** 4, setbackRear = x => .19 * x * x + .36 * x ** 4;
export const lineF = z => mix(.618, .697, smoothstep(1.48, 1.72, z)) + .032 * smoothstep(1.80, 1.88, z), lineT = (x, z) => mix(mix(.600, .708, smoothstep(-1.57, -1.72, z)), .667, smoothstep(.668, .628, Math.abs(x)));
const symmetric = P => [...P, ...P.slice().reverse().map(p => [-p[0], p[1]])], trapezoid = roundedPolygon(symmetric([[.450, .900], [.446, .868], [.330, .734], [.280, .718]]), .02);
export const trimStrip = roundedPolygon(symmetric([[.512, .925], [.474, .869]]), .004), recessed = p => p[2] < -1.8 ? Math.max(trapezoid(p[0], p[1]), p[1] - .869) : 1, DOOR_HANDLE = [[-.115, .832], [-1.065, .872]];
export const creaseLineX = z => mix(.60, .40, smoothstep(1.05, 2.00, z));
export const SHOULDER = z => .845 + .028 * smoothstep(.6, -1.8, z);
function skin(p, bumper) {
  const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x;
  const cab = smoothstep(.98, 1.20, y), L0 = sideOf(y) + plan(z) - cab * .055 * smoothstep(-.5, -1.6, z) - cab * .012 * smoothstep(.0, .7, z);
  const L = x - L0 - .011 * smoothstep(.030, -.012, y - SHOULDER(z)) * smoothstep(.14, .0, SHOULDER(z) - y) * smoothstep(1.45, 1.0, z);
  const creaseLine = .012 * smoothstep(.030, -.010, x - creaseLineX(z)) * smoothstep(2.06, 1.85, z) * smoothstep(1.02, 1.20, z);
  const C = (y - creaseLine - (hood(z) - .070 * x2 - .16 * x2 * x2)) * .95, F = (z - (front(y) - setbackFront(x))) * .93, bottom = smax(C, F, .070);
  const T = y - (roof(z) - .115 * x2), B = (z - (windshield(y) - setbackWindshield(x))) * slopeFactor(windshield, y), above = smax(smax(T, B, .070), .86 - y, .02);
  const R = ((rear(y) + setbackRear(x)) - z) * slopeFactor(rear, y);
  let f = smax(smin(bottom, above, .035), R, mix(.12, .060, cab)); f = smax(f, L, mix(z > 0 ? .11 : .085, z > 0 ? .085 : .11, smoothstep(.95, 1.10, y)));
  if (bumper) f -= .070 * smoothstep(-1.72, -2.00, z) * smoothstep(.002, .085, lineT(x, z) - y) * smoothstep(.0, .12, y - .10) - .030 * smoothstep(.44, .28, y) * smoothstep(-1.8, -2.0, z);
  else if (z < -1.8 && y > .69) f += .024 * smoothstep(.004, -.020, recessed(p)) * smoothstep(.872, .850, y) + .021 * Math.exp(-(((y - .955) / .022) ** 2)) * smoothstep(.60, .36, x) - .012 * smoothstep(.006, -.010, trimStrip(p[0], y));
  if (bumper) f += .012 * smoothstep(.512, .478, y) * smoothstep(-1.75, -1.98, z) - .010 * smoothstep(.330, .290, y) * smoothstep(1.50, 1.66, z);
  if (x > .6) for (const [a, b] of DOOR_HANDLE) { const d = Math.hypot(z - a, y - b + .004) / .058; if (d < 1.4) f += .014 * smoothstep(1.05, .35, d); }
  if (x > .50) { for (const [a, l] of [[ARCH.d, .125], [ARCH.t, .150]]) { const d = Math.hypot(z - a.z, y - a.y) - a.r; f -= .020 * smoothstep(l + .012, l - .045, d) * smoothstep(.50, .70, x) * smoothstep(-.30, .0, y - .05); } f -= .012 * smoothstep(.300, .262, y) * smoothstep(-1.10, -1.02, z) * smoothstep(.84, .74, z); }
  return f;
}
export const S = implicit(p => skin(p, 0)), SC = implicit(p => skin(p, 1)), bumper = p => p[2] > ARCH.d.z ? p[1] - lineF(p[2]) : p[2] < -1.45 ? p[1] - lineT(p[0], p[2]) : 1, SR = implicit(p => skin(p, bumper(p) < 0));
export const COVER = s => M4([s * .975, 1.016, .612], [.02, s * .14, s * .03]), MIRROR_GLASS = s => COVER(s).multiply(M4([s * .004, .005, -.0555], [0, s * .07, 0]));
