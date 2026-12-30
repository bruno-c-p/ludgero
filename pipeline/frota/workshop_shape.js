import { spline, smoothstep, mix } from './geo.js';
export const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * h * k / 6; }, smin = (a, b, k) => -smax(-a, -b, k);
export const fn = P => { const s = spline(P.map(p => p[0]), P.map(p => [p[1]])), a = P[0], b = P.at(-1), e = 1e-3, da = (s(a[0] + e)[0] - a[1]) / e, db = (b[1] - s(b[0] - e)[0]) / e; return t => t < a[0] ? a[1] + (t - a[0]) * da : t > b[0] ? b[1] + (t - b[0]) * db : s(t)[0]; };
export const slopeFactor = (f, t) => { const d = (f(t + .01) - f(t - .01)) / .02; return 1 / Math.sqrt(1 + d * d); };
export const bump = (d, l) => Math.exp(-((d / l) ** 2));
const mixture = (a, ra, b, rb, c, rc, l = .05) => { const m = Math.max(a, b, c), wa = Math.exp((a - m) / l), wb = Math.exp((b - m) / l), wc = Math.exp((c - m) / l); return (wa * ra + wb * rb + wc * rc) / (wa + wb + wc); };
export function createShape(D) {
  const { k, AXLE, hatch, relief } = D, c = {}; for (const n in D.P) c[n] = fn(D.P[n]); const { W, G, Pb, Pc, cin, topEdge, teto: roof, frente: front, tras: rear, brisa: windshield, vigia: rearWindow } = c, zm = (AXLE.zd + AXLE.zt) / 2, zb = windshield(cin(.8)), zv = rearWindow(cin(-1.2));
  const curva = n => { const a = k[n + '2'] || 0, b = k[n + '4'] || 0; return x => { x = Math.abs(x); return a * x * x + b * x ** 4; }; }, cc = curva('c'), cm = curva('m'), cf = curva('f'), cr = curva('r'), ct = curva('t'), cb = curva('b'), cv = curva('v');
  const cabin = (y, z) => { const ci = cin(z), d = W(ci) + Pb(z) - G(ci) - Pc(z); return G(y) + Pc(z) + Math.min(0, d - .002) * smoothstep(ci + .30, ci, y); };
  const sideOf = (y, z) => mix(W(y) + Pb(z), cabin(y, z), smoothstep(cin(z) - k.sc, cin(z) + k.sc, y));
  const skin = p => {
    const x = Math.abs(p[0]), [, y, z] = p, at = smoothstep(zm + .3, zm - .3, z), ci = cin(z), zone = smoothstep(zb + .28, zb - .02, z) * (hatch ? 1 : smoothstep(zv - .30, zv + .02, z)), cab = smoothstep(ci - k.sc, ci + k.sc, y) * zone;
    const L = (x - mix(W(y) + Pb(z), cab ? cabin(y, z) : 0, cab)) * mix(1, .95, cab);
    const C = (y - topEdge(z) + mix(cc(x), cm(x), at)) * slopeFactor(topEdge, z), F = (z - front(y) + cf(x)) * slopeFactor(front, y), R = (rear(y) + cr(x) - z) * slopeFactor(rear, y);
    const T = y - roof(z) + ct(x), B = (z - windshield(y) + cb(x)) * slopeFactor(windshield, y), V = (rearWindow(y) + cv(x) - z) * slopeFactor(rearWindow, y);
    let above = smax(T, B, k.tb), bottom = smax(C, F, k.cf); if (!hatch) { above = smax(above, V, k.tv); bottom = smax(bottom, R, k.mr); }
    above = smax(above, ci - .12 - y, .02); above = smax(above, z - AXLE.zd - .35, .02); if (D.zc) above = smax(above, D.zc - z, .02); let f = smin(bottom, above, k.u); if (hatch) f = smax(f, smax(R, V, k.mr), mix(k.mr, k.tv, cab));
    const top = smoothstep(ci - .02, ci + .10, y) * zone, kb = mixture(C, mix(k.cl, k.ml ?? k.cl, at), F, k.fl, R, k.rl), kc = mixture(T, k.tl, B, k.bl, V, k.vl);
    f = smax(f, L, mix(kb, kc, top)); return relief ? relief(f, p, x) : f;
  };
  return { ...c, skin, lado: sideOf, cc, cm, cf, cr, ct, cb, cv };
}
