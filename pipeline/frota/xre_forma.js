import * as THREE from 'three'; import * as g from './geo.js'; const { clamp, mix } = g;
export const RF = .3477, RT = .3246, ZF = .7085, ZT = -.7085, RK = .431, PV = [1.0, .345];
export const Q = (px, py, x = 0) => { const k = 1 + x / 3.2; px = 1447 + (px - 1447) / k; py = 454 + (py - 454) / k; return [(652 - py) / 536 + .325, (px - 260) / 536 + ZT]; };
export const withPhoto = Q => {
const P = (px, py, x = 0, sideOf = 1) => { const [y, z] = Q(px, py, Math.abs(x)); return [x * sideOf, y, z]; };
function cage(pts, r = .007) {
  const p = pts.map(([a, b, x]) => { const [y, z] = Q(a, b, x); return [z, y, x]; }), n = p.length, T = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    const [a, b, c] = [p[i], p[j], p[k]], D = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])); if (Math.abs(D) / 2 / Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(b[0] - c[0], b[1] - c[1]), Math.hypot(a[0] - c[0], a[1] - c[1])) < .003) continue;
    const A = a[0] ** 2 + a[1] ** 2, B = b[0] ** 2 + b[1] ** 2, C = c[0] ** 2 + c[1] ** 2;
    const ux = (A * (b[1] - c[1]) + B * (c[1] - a[1]) + C * (a[1] - b[1])) / D, uy = (A * (c[0] - b[0]) + B * (a[0] - c[0]) + C * (b[0] - a[0])) / D, R = Math.hypot(a[0] - ux, a[1] - uy); if (p.every((q, m) => m === i || m === j || m === k || Math.hypot(q[0] - ux, q[1] - uy) > R - 1e-7)) T.push([a, b, c, D / 2]);
  }
  const X = (z, y) => { let d = 1e9, v = 0; for (const [a, b, c, D] of T) { const u = ((b[0] - z) * (c[1] - y) - (c[0] - z) * (b[1] - y)) / D, w = ((c[0] - z) * (a[1] - y) - (a[0] - z) * (c[1] - y)) / D, t = 1 - u - w; if (u >= 0 && w >= 0 && t >= 0) return u * a[2] + w * b[2] + t * c[2]; for (const [p, q] of [[a, b], [b, c], [c, a]]) { const ex = q[0] - p[0], ey = q[1] - p[1], k = clamp(((z - p[0]) * ex + (y - p[1]) * ey) / (ex * ex + ey * ey)), e = (p[0] + ex * k - z) ** 2 + (p[1] + ey * k - y) ** 2; if (e < d) { d = e; v = mix(p[2], q[2], k); } } } return v; };
  const D = Array.from({ length: 8 }, (_, i) => [Math.cos(i * .7854) * r, Math.sin(i * .7854) * r]);
  return (z, y) => { let s = X(z, y) * 2, q = 2; for (const [a, b] of D) { s += X(z + a, y + b) + X(z + a * .5, y + b * .5); q += 2; } return s / q; };
}
function turned(l, prof, r) {
  const n = l.length, V = [], T = [], N = l.map((q, i) => { const a = l[l.closedShape ? (i + n - 1) % n : Math.max(0, i - 1)].p, b = l[l.closedShape ? (i + 1) % n : Math.min(n - 1, i + 1)].p; return g.norm([0, -(b[2] - a[2]), b[1] - a[1]]); });
  l.forEach((q, i) => { const o = g.mul(N[i], -1); for (const [a, b, c] of [[0, 0, .3], [r * .7, r * .6, .7], [r, prof, 1]]) V.push({ p: [q.p[0] - b, q.p[1] + o[1] * a, q.p[2] + o[2] * a], n: g.norm([1.02 - c, o[1] * c, o[2] * c]), c: 1 }); });
  for (let i = 0; i < (l.closedShape ? n : n - 1); i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = (i + 1) % n * 3 + j; T.push(a, a + 1, b, a + 1, b + 1, b); } return { V, T };
}
function panel(cont, X, { h = .009, flap = .012, softened = 2, ang = 40, k = 1, r = .002 } = {}) {
  const C = g.softened(cont.map(([a, b]) => { let x = .15, q; for (let i = 0; i < 5; i++) { q = Q(a, b, x); x = X(q[1], q[0]); } return [q[1], q[0]]; }), softened, ang), f = g.roundedPolygon(C), a = [0, 1].map(i => Math.min(...C.map(c => c[i])) - .004), b = [0, 1].map(i => Math.max(...C.map(c => c[i])) + .004), W = b[0] - a[0], H = b[1] - a[1];
  const S = (u, v) => { const z = a[0] + u * W, y = a[1] + v * H; return [X(z, y), y, z]; }; let m = g.grid(S, Math.ceil(W / h), Math.ceil(H / h)); if (k > .6) m = g.refine(m, S, (p, q, l) => l > .006 && Math.abs(f(p[2], p[1])) < l * .6, 1);
  m = g.cut(m, S, p => f(p[2], p[1]))[0]; const ab = flap ? g.borders(m, q => q.c).map(l => turned(g.pitch(l, k > .6 ? .006 : .018, 0), flap, r)) : []; return { S, m, flap: ab, f, X };
}
return { P, gaiola: cage, painel: panel };
};
export const { P, gaiola: cage, painel: panel } = withPhoto(Q);
export const sticker = (m, S, conts, clearance = 0) => { const F = conts.map(c => g.roundedPolygon(c)); return g.cut(m, S, p => Math.min(...F.map(f => f(p[2], p[1]))) - clearance); };
export function extrude(C, x0, x1, b = .002, { softened = 0, ang = 40 } = {}) {
  let c = softened ? g.softened(C, softened, ang) : C.map(p => p.slice()), A = 0; const n = c.length; for (let i = 0; i < n; i++) { const p = c[i], q = c[(i + 1) % n]; A += p[0] * q[1] - p[1] * q[0]; } if (A < 0) c.reverse();
  const N = c.map((p, i) => { const q = c[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; }), mt = c.map((_, i) => { const a = N[(i + n - 1) % n], q = N[i], d = 1 + a[0] * q[0] + a[1] * q[1], k = Math.min(3, 1 / Math.max(d, .2)); return [(a[0] + q[0]) * k, (a[1] + q[1]) * k]; });
  const V = [], T = [], ring = b > 0 ? [[-b, x0, -1], [-b * .3, x0 + b * .3, -.7], [0, x0 + b, 0], [0, x1 - b, 0], [-b * .3, x1 - b * .3, .7], [-b, x1, 1]] : [[0, x0, 0], [0, x1, 0]], w = ring.length;
  const sn = c.map((_, i) => { const a = N[(i + n - 1) % n], q = N[i]; return a[0] * q[0] + a[1] * q[1] > .75 ? g.norm([a[0] + q[0], a[1] + q[1], 0]) : 0; });
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, o = V.length; for (const [e, nn] of [[i, sn[i] || N[i]], [j, sn[j] || N[i]]]) for (const [of, x, nx] of ring) V.push({ p: [x, c[e][1] + mt[e][1] * of, c[e][0] + mt[e][0] * of], n: g.norm([nx, nn[1] * (1 - Math.abs(nx) * .8 + 1e-3), nn[0] * (1 - Math.abs(nx) * .8 + 1e-3)]) }); for (let k = 0; k < w - 1; k++) T.push(o + k, o + k + 1, o + w + k, o + k + 1, o + w + k + 1, o + w + k); }
  const tri = THREE.ShapeUtils.triangulateShape(c.map((p, i) => new THREE.Vector2(p[0] - mt[i][0] * b, p[1] - mt[i][1] * b)), []); for (const [x, s] of [[x0, -1], [x1, 1]]) { const o = V.length; c.forEach((p, i) => V.push({ p: [x, p[1] - mt[i][1] * b, p[0] - mt[i][0] * b], n: [s, 0, 0] })); for (const t of tri) T.push(...t.map(i => i + o)); }
  return g.clean({ V, T });
}
export const circle = (z, y, r, n = 20, a0 = 0) => Array.from({ length: n }, (_, i) => [z + Math.cos(a0 + i / n * 6.28319) * r, y + Math.sin(a0 + i / n * 6.28319) * r]);
const se = (a, n) => { const c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** (2 / n), Math.sign(s) * Math.abs(s) ** (2 / n)]; };
export function shell(est, nu, nv, { plus, a0 = 0, a1 = Math.PI * 2 } = {}) {
  const s = g.spline(est.map(e => e[0]), est.map(e => e.slice(1))), z0 = est[0][0], z1 = est.at(-1)[0];
  const S = (u, v) => { const z = mix(z0, z1, clamp(u)), [t, b, w, n, m] = s(z), [c, q] = se(mix(a0, a1, v), n), yc = mix(b, t, m), x = w * c, y = yc + q * (q > 0 ? t - yc : yc - b); return plus ? plus(x, y, z, q) : [x, y, z]; };
  return { S, m: g.grid(S, nu, nv, -1) };
}
export function sleeve(A, B, est, nu, nv) {
  const d = g.norm(g.sub(B, A)), X = g.norm(g.cross([0, 1, 0], d)), Y = g.cross(d, X), s = g.spline(est.map(e => e[0]), est.map(e => e.slice(1)));
  const S = (u, v) => { const t = mix(est[0][0], est.at(-1)[0], clamp(u)), [a, b, n, o] = s(t), [c, q] = se(v * Math.PI * 2, n), p = g.add(A, g.sub(B, A), t); return g.add(g.add(p, X, c * Math.max(a, 1e-4)), Y, q * Math.max(b, 1e-4) + (o || 0)); }; return { S, m: g.grid(S, nu, nv, -1), d, X, Y };
}
export const L = {
  X: [[[0, 0], [.30, 0], [.52, .34], [.80, 0], [1.12, 0], [.68, .52], [1.02, 1], [.72, 1], [.50, .68], [.24, 1], [-.08, 1], [.34, .50]]],
  R: [[[0, 0], [.24, 0], [.24, .30], [.46, .30], [.68, 0], [.98, 0], [.70, .36], [.90, .52], [.90, .84], [.74, 1], [0, 1], [0, .76], [.64, .76], [.64, .54], [0, .54]]],
  E: [[[0, 0], [1.1, 0], [1.0, .22], [.26, .22], [.26, .39], [.84, .39], [.84, .60], [.26, .60], [.26, .78], [1.0, .78], [1.1, 1], [0, 1]]],
  3: [[[0, 0], [.9, 0], [.9, 1], [0, 1], [0, .78], [.62, .78], [.62, .61], [.15, .61], [.15, .39], [.62, .39], [.62, .22], [0, .22]]],
  0: [[[0, 0], [.9, 0], [.9, 1], [0, 1], [0, .22], [.28, .22], [.28, .78], [.62, .78], [.62, .22], [0, .215]]],
  B: [[[0, 0], [.80, 0], [.96, .14], [.96, .40], [.86, .50], [.96, .60], [.96, .86], [.80, 1], [0, 1], [0, .78], [.68, .78], [.68, .61], [0, .61], [0, .39], [.68, .39], [.68, .22], [.26, .22], [.26, .385], [0, .385]]],
  I: [[[0, 0], [.27, 0], [.27, 1], [0, 1]]],
  Z: [[[0, 0], [1, 0], [1.05, .22], [.40, .22], [1, .78], [1, 1], [0, 1], [-.05, .78], [.60, .78], [0, .22]]],
  1: [[[.30, 0], [.58, 0], [.58, 1], [.34, 1], [.12, .82], [.12, .68], [.30, .74]]],
  2: [[[0, 0], [.9, 0], [.9, .22], [.28, .22], [.28, .39], [.9, .39], [.9, 1], [0, 1], [0, .78], [.62, .78], [.62, .61], [0, .61]]],
  5: [[[0, 0], [.9, 0], [.9, .61], [.28, .61], [.28, .78], [.9, .78], [.9, 1], [0, 1], [0, .39], [.62, .39], [.62, .22], [0, .22]]],
};
export function letters(t, o, slopeFactor, h, { larg: widthOf = .8, thickness = .14, ital = .35, sobe: raiseBy = 0 } = {}) {
  const R = [], c = Math.cos(slopeFactor), s = Math.sin(slopeFactor); let x = 0; for (const ch of t) { for (const k of L[ch]) R.push(k.map(([a, b]) => { const X = (x + a * (ch === 'I' ? Math.min(1, widthOf) : widthOf) + b * ital) * h, Y = (b + raiseBy * (x + a * widthOf)) * h; return [o[0] + X * c - Y * s, o[1] + X * s + Y * c]; })); x += widthOf * (ch === 'I' ? .42 : 1) + thickness; } R.larg = x * h; return R;
}
