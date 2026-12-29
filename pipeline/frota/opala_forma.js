import { spline, smoothstep, mix, implicit } from './geo.js';
export const AXLE = { zd: 1.600, zt: -1.067, r: .325, xd: .705, xt: .700 };
export const ARCH = { d: { z: 1.609, y: .300, r: .398, k: 1.12 }, t: { z: -1.100, y: .300, r: .395, k: 1.16 } };
export const wheelArch = (a, z, y) => Math.hypot(z - a.z, (y - a.y) * a.k) - a.r;
const fn = (...P) => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
const sideOf = fn([.18, .755], [.27, .806], [.38, .845], [.50, .868], [.62, .878], [.72, .877], [.80, .866], [.87, .846], [.93, .818], [1.0, .775]);
const plan = fn([-2.34, -.075], [-2.15, -.045], [-1.85, -.014], [-1.45, .004], [-1.1, .006], [-.7, -.008], [-.2, -.018], [.3, -.016], [.9, -.006], [1.4, 0], [1.8, -.004], [2.1, -.018], [2.34, -.040]);
const topEdge = fn([-2.36, .940], [-2.25, .958], [-2.0, .984], [-1.7, 1.002], [-1.4, 1.004], [-1.1, .994], [-.8, .974], [-.45, .953], [0, .944], [.5, .946], [.9, .948], [1.2, .944], [1.6, .928], [1.9, .910], [2.1, .893], [2.36, .862]);
const front = fn([.18, 2.030], [.26, 2.092], [.34, 2.140], [.44, 2.182], [.54, 2.215], [.64, 2.242], [.74, 2.265], [.80, 2.279], [.88, 2.296]);
const rear = fn([.18, -2.060], [.28, -2.150], [.38, -2.212], [.48, -2.245], [.58, -2.262], [.70, -2.280], [.82, -2.300], [.90, -2.313], [.97, -2.318]);
const roof = fn([-2.0, .890], [-1.8, .985], [-1.62, 1.068], [-1.4, 1.156], [-1.15, 1.243], [-.9, 1.311], [-.65, 1.356], [-.4, 1.379], [-.12, 1.387], [.12, 1.386], [.36, 1.376], [.56, 1.357], [.70, 1.338]);
const windshield = fn([.80, 1.185], [.93, 1.022], [1.03, .900], [1.13, .778], [1.23, .656], [1.32, .546], [1.42, .425]);
const cabin = fn([.88, .796], [.96, .780], [1.06, .749], [1.16, .713], [1.25, .677], [1.33, .640], [1.42, .590]);
export const setbackWindshield = x => .16 * x * x, setbackFront = x => .024 * smoothstep(0, .52, x) - .012 * smoothstep(.60, .78, x), setbackRear = x => .035 * x * x + .05 * x ** 6;
export const creaseLineX = z => mix(.440, .520, smoothstep(1.15, 2.1, z));
const slopeFactor = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
function skin(p) {
  const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x, xs = Math.sqrt(x2 + .0009);
  const L = x - sideOf(y) - plan(z);
  const ress = smoothstep(1.15, 1.50, z) * (.028 * smoothstep(.024, -.018, x - creaseLineX(z)) - .007 + .006 * smoothstep(.12, 0, x) * smoothstep(1.2, 1.4, z));
  const C = (y - ress - topEdge(z) + .020 * x2 + .035 * x2 * x2) * .985, F = (z - front(y) + setbackFront(xs)) * .965, T = (y - ress - .894 + .786 * (z - 2.135 + .6 * setbackFront(xs)) + .010 * x2) * .786;
  const R = (rear(y) + setbackRear(x) + .020 * smoothstep(.745, .715, x) * smoothstep(.880, .855, y) * smoothstep(.575, .60, y) - z) * .985;
  let c = smax(C, L, mix(mix(.085, .050, smoothstep(-.7, -1.7, z)), .065, smoothstep(1.0, 1.9, z))); if (z > 1.8) c = smax(smax(c, T, .022), F, mix(.10, .030, smoothstep(.46, .56, y))); c = smax(c, R, mix(.09, .030, smoothstep(.44, .54, y)));
  const La = x - (cabin(y) - .070 * smoothstep(-.55, -1.75, z) ), H = (y - roof(z) + .050 * x2 + .06 * x2 * x2) * slopeFactor(roof, z), B = (z - windshield(y) + setbackWindshield(x)) * slopeFactor(windshield, y);
  let t = smax(smax(H, B, .055), .86 - y, .02); t = smax(t, La * .93, .085);
  let f = smin(c, t, .050);
  if (x > .55) { for (const a of [ARCH.d, ARCH.t]) { const d = wheelArch(a, z, y); f -= .011 * Math.exp(-(((d - .010) / .036) ** 2)) * smoothstep(.55, .70, x) * smoothstep(.26, .33, y); } f -= .008 * smoothstep(.335, .285, y) * smoothstep(-.74, -.66, z) * smoothstep(1.25, 1.17, z); }
  return f;
}
export const S = implicit(skin);
