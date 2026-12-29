import { spline, smoothstep, mix, clamp, implicit, roundedPolygon, softened } from './geo.js';
export const AXLE = { zd: 1.7425, zt: -1.3425, r: .365, xd: .765, xt: .765 };
export const fn = (...P) => { if (P[0][0] > P[1][0]) P.reverse(); const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
const straightLine = (...P) => { if (P[0][0] > P[1][0]) P.reverse(); return t => { let i = 0; while (i < P.length - 2 && P[i + 1][0] < t) i++; const [a, b] = [P[i], P[i + 1]]; return mix(a[1], b[1], (t - a[0]) / (b[0] - a[0])); }; };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
const slopeFactor = (f, t) => { const d = (f(t + .002) - f(t - .002)) / .004; return 1 / Math.sqrt(1 + d * d); };
const curved = (P, r = .01, v = 3) => roundedPolygon(softened(P, v), r);
const sideOf = fn([.42, .866], [.50, .878], [.58, .883], [.68, .882], [.76, .879], [.88, .880], [1.00, .880], [1.10, .872], [1.18, .855], [1.25, .832], [1.30, .815], [1.45, .768], [1.60, .718], [1.72, .675], [1.82, .636]);
const sideB = fn([.42, .866], [.50, .878], [.58, .883], [.68, .882], [.80, .880], [.95, .880], [1.08, .874], [1.20, .861], [1.32, .843]);
const plan = fn([-2.6, -.022], [-2.3, -.008], [-1.8, 0], [0, 0], [1.2, 0], [1.5, -.004], [1.75, -.017], [1.95, -.038], [2.12, -.056], [2.3, -.069], [2.6, -.094]);
export const stepY = z => .660 - .045 * (z - 1.15), DEG = .034;
const ramp = (a, b, t) => { t = clamp((t - a) / (b - a)); return t + .06 * Math.sin(t * Math.PI * 2) * -1; };
const step = (y, z) => .0125 * ramp(stepY(z) + DEG, stepY(z) - DEG, y) * smoothstep(1.42, 1.30, z) * smoothstep(-2.42, -2.25, z);
export const ABRE = { d: curved([[2.26, .16], [2.196, .405], [2.157, .465], [2.108, .559], [2.058, .662], [2.008, .760], [1.945, .824], [1.849, .857], [1.735, .864], [1.624, .841], [1.542, .803], [1.475, .752], [1.424, .690], [1.396, .627], [1.366, .555], [1.325, .478], [1.27, .434], [1.20, .16]], .012, 2),
  t: curved([[-.90, .16], [-.922, .470], [-.932, .560], [-.945, .660], [-.983, .752], [-1.050, .829], [-1.150, .887], [-1.265, .915], [-1.380, .917], [-1.500, .893], [-1.600, .841], [-1.668, .770], [-1.712, .698], [-1.746, .620], [-1.786, .546], [-1.830, .470], [-1.90, .16]], .012, 2) };
export const OUTSIDE = { d: curved([[2.46, .16], [2.345, .415], [2.287, .505], [2.234, .620], [2.163, .731], [2.092, .820], [2.020, .908], [1.930, .975], [1.820, 1.006], [1.710, 1.014], [1.610, 1.003], [1.525, .970], [1.448, .922], [1.388, .872], [1.358, .812], [1.345, .735], [1.312, .642], [1.258, .556], [1.170, .496], [.985, .450], [.94, .16]], .012, 2),
  t: curved([[-.80, .16], [-.803, .60], [-.803, .800], [-.838, .872], [-.915, .945], [-1.010, 1.004], [-1.120, 1.046], [-1.210, 1.067], [-1.305, 1.078], [-1.404, 1.080], [-1.495, 1.069], [-1.586, 1.042], [-1.670, .998], [-1.742, .943], [-1.802, .880], [-1.848, .812], [-1.884, .740], [-1.915, .650], [-1.950, .565], [-2.012, .505], [-2.10, .16]], .012, 2) };
const WIDE = .9175, shape = t => t <= 0 ? 0 : 1 - (1 - Math.min(1, t / .70)) ** 1.9 - .10 * smoothstep(.80, 1, t);
const widen = (x, y, z) => {
  const k = z > 0 ? 'd' : 't'; if (z > 0 ? z < .9 || z > 2.5 : z > -.78 || z < -2.15) return x; const d = -OUTSIDE[k](z, y); if (d <= 0) return x; const e = Math.max(0, ABRE[k](z, y)), t = d / (d + e + 1e-6); return x + (WIDE + plan(z) * .92 - x) * shape(t); };
export const DOOR_HANDLE = [[.352, 1.114], [-.536, 1.143]], SCOOP = .047;
const pit = (y, z) => { for (const [a, b] of DOOR_HANDLE) { const d = Math.hypot(z - a, y - b) / SCOOP; if (d < 1) return .018 * (1 - d * d); } return 0; };
const flank = (profile, y, z, cab) => widen(profile(y) - pit(y, z) + plan(z) - cab * (.012 * smoothstep(-.3, -.75, z) + .022 * smoothstep(.35, 1.2, z)) + step(y, z), y, z);
export const setbackWindshield = x => .44 * x * x, setbackFront = (x, y) => { const t = clamp((y - .85) / .2); return (.10 + .04 * t) * x * x + (.36 + .19 * t) * x ** 4; };
const face = fn([.40, 2.590], [.60, 2.600], [.75, 2.595], [.853, 2.578], [.92, 2.561], [.985, 2.536], [1.05, 2.503], [1.10, 2.464], [1.15, 2.41]);
const faceC = straightLine([.38, 2.570], [.44, 2.592], [.50, 2.606], [.60, 2.6165], [.68, 2.6265], [.755, 2.6265], [.782, 2.621], [.800, 2.612], [.830, 2.590], [.846, 2.580], [.92, 2.561], [.985, 2.536]);
const faceCs = y => (faceC(y - .009) + 2 * faceC(y) + faceC(y + .009)) / 4;
const hood = fn([1.15, 1.345], [1.40, 1.310], [1.60, 1.281], [1.85, 1.233], [2.10, 1.173], [2.27, 1.131], [2.42, 1.092], [2.55, 1.050], [2.65, 1.01]);
const roof = fn([-.85, 1.758], [-.70, 1.781], [-.50, 1.797], [-.25, 1.807], [0, 1.807], [.20, 1.797], [.40, 1.779], [.60, 1.751], [.80, 1.716], [.95, 1.682]);
const windshield = fn([1.05, 1.905], [1.261, 1.558], [1.40, 1.327], [1.55, 1.077], [1.689, .841], [1.80, .650]);
const rearSide = fn([.40, -.770], [1.10, -.780], [1.28, -.788], [1.43, -.793], [1.60, -.782], [1.72, -.760], [1.82, -.735]);
const lineQ = fn([-2.62, .8255], [-2.43, .826], [-2.22, .832], [-2.09, .850], [-1.96, .8585], [-1.83, .8645], [-1.70, .869], [-1.60, .877], [-1.535, .892], [-1.485, .902], [-1.42, .879], [-1.33, .838], [-1.20, .797], [-1.05, .738], [-.9, .68]);
export const line = p => lineQ(Math.abs(p[0]) - p[2]);
export const creaseLineX = z => mix(.575, .455, smoothstep(1.5, 2.45, z));
const pocket = (x, y, z0) => { const w = clamp((.667 - y) / .010) * smoothstep(.520, .556, y); if (!w || x < .48 || x > .87) return z0; const d = z0 - (x > .712 ? 2.432 : 2.432 + (.712 - x) * .86); return z0 - w * smoothstep(.48, .54, x) * smoothstep(.87, .84, x) * (d + Math.sqrt(d * d + .0003)) / 2; };
export const lipX = y => mix(.519, .535, (.59 - y) / .15);
function cabin(p, bumper) {
  const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x, cab = smoothstep(1.22, 1.36, y);
  const L = x - flank(sideOf, y, z, cab), fz = bumper ? faceCs : face;
  const creaseLine = .009 * smoothstep(.045, -.02, x - creaseLineX(z)) * smoothstep(2.50, 2.30, z) * smoothstep(1.54, 1.75, z), C = (y - creaseLine - (hood(z) - .050 * x2 - .100 * x2 * x2)) * .96;
  let zs = fz(y) - setbackFront(x, y); if (bumper) { zs = pocket(x, y, zs); zs += .012 * clamp((lipX(y) + .004 - x) / .008) * (y < .60); } const F = (z - zs) * Math.max(.55, slopeFactor(fz, y)) * .95, bottom = smax(C, F, .042);
  const T = y - (roof(z) - .070 * x2 - .05 * x2 * x2), B = (z - (windshield(y) - setbackWindshield(x))) * slopeFactor(windshield, y), above = smax(smax(T, B, .060), 1.12 - y, .02);
  let f = smin(bottom, above, .030); f = smax(f, rearSide(y) + .05 * x2 - z, mix(.06, .085, cab)); return smax(f, L, mix(mix(.085, .150, smoothstep(-.50, -.70, z)), mix(.085, .16, smoothstep(-.50, -.70, z)), cab));
}
export const borderY = z => 1.262 - .0235 * (z + .805);
export const TRUCK_BED = { x: .735, z0: -2.418, z1: -.870, y: .842 };
const box = (p, c, h, r) => { const q = [0, 1, 2].map(k => Math.abs(p[k] - c[k]) - h[k] + r); return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0) - r; };
export const WHEEL_BOX = { x: .555, h: .225, l: .430 };
export const gap = p => { const C = TRUCK_BED, a = [Math.abs(p[0]), p[1], p[2]], v = box(a, [0, C.y + .4, (C.z0 + C.z1) / 2], [C.x, .4, (C.z1 - C.z0) / 2], .035), c = box(a, [WHEEL_BOX.x + .3, C.y, AXLE.zt], [.3, WHEEL_BOX.h, WHEEL_BOX.l], .05); return smax(v, -c, .03); };
const rear = fn([.55, -2.478], [.75, -2.492], [.95, -2.497], [1.10, -2.496], [1.22, -2.488], [1.32, -2.474]);
const housingB = p => {
  const x = Math.abs(p[0]), [, y, z] = p; let f = x - flank(sideB, y, z, 0); f = smax(f, y - borderY(z), .035); f = smax(f, z + .808, .022);
  return smax(f, (rear(y) + .022 * x * x + .05 * x ** 4 - z) * .99, mix(.10, .125, smoothstep(.9, .7, y)));
};
export const S = implicit(p => cabin(p, 0)), SC = implicit(p => cabin(p, 1)), SR = implicit(p => cabin(p, p[1] < line(p)));
export const SB = implicit(p => smax(housingB(p), -gap(p), .016)), SF = implicit(housingB);
