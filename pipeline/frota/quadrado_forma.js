import { spline, smoothstep, mix, implicit } from './geo.js';
export const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
export const fn = Q => { const P = [...Q].sort((a, b) => a[0] - b[0]), s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
const slopeFactor = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export function create(P, { arches = [], beltline = .90, extra, hoodExtra, door, radiusArch = .009, ramp = [.070, .052] } = {}) {
  const W = fn(P.W), Pb = fn(P.Pb), Pc = fn(P.Pc), front = fn(P.frente), lid = fn(P.tampa), rearWindow = fn(P.vigia), hood = fn(P.capo), roof = fn(P.teto), windshield = fn(P.brisa), trunk = P.trunk && fn(P.trunk), k = P.k;
  const raiseBy = P.sobe ? fn(P.sobe) : () => 0, creaseLine = P.creaseLine && fn(P.creaseLine);
  const setbackWindshield = x => k.b2 * x * x, setbackFront = x => k.f2 * x * x + k.f4 * x ** 4, setbackRear = x => k.r2 * x * x + k.r4 * x ** 4, setbackRearWindow = x => k.v2 * x * x;
  const skin = p => {
    const x = Math.abs(p[0]), [, y, z] = p, x2 = x * x, cab = smoothstep(beltline, beltline + .10, y);
    const yo = y - raiseBy(z) * smoothstep(.66, .84, y) * smoothstep(1.20, 1.00, y), L = (x - W(yo) - mix(Pb(z), Pc(z), cab)) * mix(1, .95, cab);
    const C = (y - (hoodExtra ? hoodExtra(x, z) : 0) - hood(z) + k.c2 * x2 + k.c4 * x2 * x2) * slopeFactor(hood, z), F = (z - front(y) + setbackFront(x)) * slopeFactor(front, y);
    const T = (y - roof(z) + k.t2 * x2 + k.t4 * x2 * x2) * slopeFactor(roof, z), B = (z - windshield(y) + setbackWindshield(x)) * slopeFactor(windshield, y), R = (lid(y) + setbackRear(x) - z) * slopeFactor(lid, y), V = (rearWindow(y) + setbackRearWindow(x) - z) * slopeFactor(rearWindow, y);
    const nose = smax(C, F, k.cf), kq = mix(k.fl, k.tl, smoothstep(.3, -.6, z));
    let f;
    if (trunk) {
      const M = (y - trunk(z) + k.m2 * x2) * slopeFactor(trunk, z), above = smax(smax(smax(T, B, k.tb), V, k.tv), beltline - .08 - y, .02), tail = smax(smax(M, R, k.mr), z - .2, .02);
      f = smin(smin(smax(nose, .2 - z, .02), above, k.cb), tail, k.vm); f = smin(f, smax(smax(y - beltline + .04, z - .5, .02), -.5 - z, .02), .02);
    } else { const above = smax(smax(smax(T, B, k.tb), V, k.tv), beltline - .08 - y, .02); f = smin(nose, above, k.cb); f = smax(f, R, k.rv); f = smax(f, mix(V, -9, smoothstep(beltline + .06, beltline - .04, y)), k.tv); }
    const top = smoothstep(beltline - .02, beltline + .08, y); f = smax(f, L, mix(mix(k.cl, kq, Math.max(smoothstep(1.55, 1.75, z), smoothstep(...(P.rz || [-1.55, -1.75]), z))), mix(mix(k.bl, k.sl, smoothstep(.35, 0, z)), k.vl, smoothstep(...(P.kz || [-1.0, -1.4]), z)), top));
    if (x > .55) for (const a of arches) { const d = Math.hypot(z - a.z, y - a.y) - a.r; f -= radiusArch * smoothstep(ramp[0], ramp[1], Math.abs(d)) * (1 - .35 * smoothstep(.03, 0, Math.abs(d))) * smoothstep(.55, .70, x) * smoothstep(a.y - .08, a.y + .06, y); }
    if (creaseLine && x > .5) { const d = (y - creaseLine(z)) / .011; f -= (P.k.vi ?? .0045) * Math.exp(-d * d) * smoothstep(1.72, 1.45, z) * smoothstep(...(P.vz || [-1.76, -1.70]), z); }
    return extra ? extra(p, x, f) : f;
  };
  return { skin, W, capo: hood, teto: roof, brisa: windshield, frente: front, tampa: lid, vigia: rearWindow, trunk, setbackWindshield, setbackFront, setbackRear, setbackRearWindow };
}
export const assemble = c => implicit(p => c.skin(p));
