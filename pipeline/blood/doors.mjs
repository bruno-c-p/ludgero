import fs from 'node:fs'; import { gzipSync } from 'node:zlib'; import { pathToFileURL } from 'node:url';
import '../frota/three_hook.mjs'; import { readVehicle } from '../frota/vehicle_file.mjs'; import { buildTree, castRay } from '../frota/occlusion.mjs'; import { FROTA } from '../../game/js/frota/catalogo.js';
const DEPTH = .23;
const OUTLINE = { ecosport: [[-.345, 1.566], [-.121, 1.572], [.072, 1.568], [.265, 1.532], [.459, 1.434], [.624, 1.317], [.755, 1.194], [.796, 1.125], [.822, .971], [.830, .706], [.809, .567], [.778, .452], [.750, .412], [.720, .404], [.258, .408], [-.250, .413], [-.248, .661], [-.234, .729], [-.262, .795], [-.281, 1.093], [-.330, 1.317]],
  kombi: [[1.419, .773], [1.388, .786], [1.326, .794], [1.245, .797], [.815, .798], [.805, .804], [.801, .815], [.801, .824], [.803, 1.209], [.811, 1.712], [.813, 1.720], [.822, 1.727], [1.615, 1.721], [1.604, 1.685], [1.739, 1.345], [1.768, 1.321], [1.813, 1.313], [1.823, 1.297], [1.839, 1.279], [1.869, 1.254], [1.887, 1.235], [1.918, 1.195], [1.928, 1.177], [1.943, 1.144], [1.952, 1.114], [1.960, 1.078], [1.972, .992], [1.980, .851], [1.983, .700], [1.981, .629], [1.977, .590], [1.965, .522], [1.952, .462], [1.945, .452], [1.939, .449], [1.621, .452], [1.612, .453], [1.606, .457], [1.600, .466], [1.582, .505], [1.536, .634], [1.510, .689], [1.495, .711], [1.471, .737], [1.444, .759]],
  c3: [[-.218, .578], [-.223, .683], [-.235, .787], [-.266, .985], [-.268, .998], [-.266, 1.000], [-.325, 1.456], [-.322, 1.460], [-.167, 1.454], [-.089, 1.449], [.055, 1.430], [.139, 1.415], [.204, 1.400], [.286, 1.373], [.361, 1.344], [.443, 1.306], [.497, 1.277], [.560, 1.236], [.587, 1.217], [.641, 1.173], [.677, 1.139], [.705, 1.107], [.721, 1.084], [.753, 1.026], [.764, .998], [.778, .953], [.788, .904], [.794, .863], [.797, .792], [.796, .710], [.794, .649], [.788, .575], [.779, .505], [.770, .459], [.740, .331], [.730, .329], [.271, .340], [-.051, .350], [-.214, .357], [-.220, .360], [-.218, .415]],
  hb20: [[.740, .987], [.753, .921], [.761, .845], [.764, .741], [.762, .654], [.751, .540], [.733, .417], [.722, .357], [.715, .331], [.709, .317], [.699, .305], [.692, .302], [.660, .300], [.569, .299], [-.195, .312], [-.297, .314], [-.299, .317], [-.301, .354], [-.299, .501], [-.303, .621], [-.309, .701], [-.351, 1.110], [-.403, 1.425], [-.339, 1.444], [-.289, 1.449], [-.214, 1.453], [-.159, 1.452], [-.051, 1.443], [.009, 1.432], [.070, 1.417], [.131, 1.398], [.165, 1.385], [.273, 1.342], [.381, 1.294], [.439, 1.266], [.496, 1.235], [.606, 1.169], [.634, 1.148]] };
for (const k of Object.keys(FROTA)) if (FROTA[k].caminhao) OUTLINE[k] = (await import(`../frota/${k}.js`)).carro.contorno;
const HAS_PILLAR_FOOT = ['corcel', 'delrey', 'escort', 'corolla'];
const FRAMELESS = ['opala'];
const HAS_CORNER = ['golq', 'parati', 'saveiro', 'voyage', 'palio', 's10'];
const DASH_END = { golq: .42, parati: .42, saveiro: .42, voyage: .42, palio: .42 };
export function openPiece(file, name) {
  const { J, body } = readVehicle(file), q = J.pecas.find(q => q.nome === name); if (!q) return null; const b = Uint8Array.from(body).buffer, k = J.L / 32767;
  const P = new Int16Array(b, q.p, q.n * 4), N = new Int16Array(b, q.q, q.n * 4), C = new Uint8Array(b, q.c, q.n * 4), A = new Uint8Array(b, q.a, q.n * 4), I = q.n < 65536 ? new Uint16Array(b, q.i, q.ni) : new Uint32Array(b, q.i, q.ni);
  const id = new Map(), w = new Int32Array(q.n); for (let i = 0; i < q.n; i++) { const c = (P[i * 4] + 32768) * 4294967296 + (P[i * 4 + 1] + 32768) * 65536 + P[i * 4 + 2] + 32768; let g = id.get(c); if (g === undefined) id.set(c, g = i); w[i] = g; }
  return { nome: name, P, N, C, A, I, k, w, n: q.n };
}
function groups(n, I, w) {
  const parent = Int32Array.from({ length: n }, (_, i) => i), find = i => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i; };
  if (w) for (let i = 0; i < n; i++) parent[find(i)] = find(w[i]);
  for (let t = 0; t < I.length; t += 3) { const a = find(I[t]); parent[find(I[t + 1])] = a; parent[find(I[t + 2])] = a; }
  const rootOf = new Int32Array(n), L = new Map(); for (let i = 0; i < n; i++) { const r = rootOf[i] = find(i); let c = L.get(r); if (!c) L.set(r, c = { v: [], t: [] }); c.v.push(i); } for (let t = 0; t < I.length; t += 3) L.get(rootOf[I[t]]).t.push(t); return [...L.values()];
}
const bounds = (g, c) => { const a = [9, 9, 9], b = [-9, -9, -9]; for (const i of c.v) for (let e = 0; e < 3; e++) { const v = g.P[i * 4 + e] * g.k; a[e] = Math.min(a[e], v); b[e] = Math.max(b[e], v); } return [a, b]; };
function loops(g, c) {
  const E = new Map(), M = 1e6; for (const t of c.t) for (let e = 0; e < 3; e++) { const a = g.w[g.I[t + e]], b = g.w[g.I[t + (e + 1) % 3]]; if (a === b) continue; if (E.get(b * M + a)) E.set(b * M + a, E.get(b * M + a) - 1); else E.set(a * M + b, (E.get(a * M + b) || 0) + 1); }
  const next = new Map(); for (const [k, n] of E) if (n > 0) { const a = Math.floor(k / M); next.set(a, [...(next.get(a) || []), k % M]); }
  const R = []; for (const start of next.keys()) { let l = [start], a = start; for (;;) { const s = next.get(a); if (!s?.length) break; a = s.pop(); if (a === start) break; l.push(a); } if (l.length > 8) R.push(l); } return R;
}
const area = L => Math.abs(L.reduce((s, p, i) => { const q = L[(i + 1) % L.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0)) / 2;
function signedDistance(L, z, y) {
  let d = 1e9, inside = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const [ax, ay] = L[j], [bx, by] = L[i], ex = bx - ax, ey = by - ay, wx = z - ax, wy = y - ay, t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1))), qx = wx - ex * t, qy = wy - ey * t; d = Math.min(d, qx * qx + qy * qy); if (ay > y !== by > y && z < ex * (y - ay) / ey + ax) inside = !inside; } return (inside ? -1 : 1) * Math.sqrt(d);
}
function simplify(L, e = .0012) {
  const f = (a, b) => { let k = -1, m = e; const [ax, ay] = L[a], [bx, by] = L[b % L.length], l = Math.hypot(bx - ax, by - ay) || 1; for (let i = a + 1; i < b; i++) { const d = Math.abs((L[i][0] - ax) * (by - ay) - (L[i][1] - ay) * (bx - ax)) / l; if (d > m) { m = d; k = i; } } return k < 0 ? [L[a]] : [...f(a, k), ...f(k, b)]; }; const h = L.length >> 1; return [...f(0, h), ...f(h, L.length)];
}
export function outlineDoor(name) {
  const S = FROTA[name].ficha, b = FROTA[name].lugares[0], bz = b.em[2], c0 = openPiece(name + '.perto.bin', 'corpo0'), c1 = openPiece(name + '.bin', 'corpo1'), v0 = openPiece(name + '.perto.bin', 'vidro0');
  const sheetGroup = g => groups(g.n, g.I, g.w).map(c => ({ c, x: bounds(g, c) })).filter(({ c, x: [a, b] }) => a[0] > .25 && b[1] - a[1] > .35 && a[1] < .7 && b[2] - a[2] > .5 && b[2] - a[2] < 1.7 && a[2] < bz + .3 && b[2] > bz + .1 && c.v.filter(i => g.A[i * 4 + 3] === 1).length > c.v.length * .3).sort((p, q) => q.c.v.length - p.c.v.length)[0];
  let g = c0, m = sheetGroup(c0); if (!m) { g = c1; m = sheetGroup(c1); }
  let P = OUTLINE[name], edge = null; if (!P) { const L = loops(g, m.c).map(l => ({ l, p: l.map(i => [g.P[i * 4 + 2] * g.k, g.P[i * 4 + 1] * g.k]) })).sort((a, b) => area(b.p) - area(a.p))[0]; P = simplify(L.p); }
  const top = Math.max(...P.map(p => p[1])), z0 = Math.min(...P.map(p => p[0])), z1 = Math.max(...P.map(p => p[0])); let V = null;
  if (top < 1.12) { const L = groups(v0.n, v0.I, v0.w).map(c => ({ c, x: bounds(v0, c) })).filter(({ x: [a, b] }) => a[0] > .3 && b[1] > top + .1 && (a[2] + b[2]) / 2 > z0 && (a[2] + b[2]) / 2 < z1 && b[2] - a[2] > .3).sort((p, q) => q.c.v.length - p.c.v.length)[0];
    if (L) { const K = L.c.v.map(i => [v0.P[i * 4 + 2] * v0.k, v0.P[i * 4 + 1] * v0.k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), halfHull = Q => { const h = []; for (const p of Q) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); }; V = simplify([...halfHull(K), ...halfHull(K.reverse())]); } else console.log('  no glass for the door of', name); }
  const molding = .030, f = V ? (z, y) => Math.min(signedDistance(P, z, y), Math.max(Math.min(signedDistance(V, z, y), y < top + .03 ? signedDistance(V, z, y + .05) : 9) - molding, z0 - .02 - z)) : (z, y) => signedDistance(P, z, y);
  const fv = (z, y) => Math.min(signedDistance(P, z, y), signedDistance(V, z, y) - .018);
  return { nome: name, S, P, V, f, fv, top, z0, z1, y0: Math.min(...P.map(p => p[1])), height: Math.max(top, ...(V || []).map(p => p[1] + molding)), c0, c1, v0 };
}
const norm = (P, N, i) => [N[i * 4] / 32767, N[i * 4 + 1] / 32767, N[i * 4 + 2] / 32767];
export function cutPiece(d, g, withSkin, whole) {
  const f = FRAMELESS.includes(d.nome) && !g.nome.startsWith('vidro') ? (z, y) => signedDistance(d.P, z, y) : d.f, side = new Uint8Array(g.n), removed = [], V = [], T = [], k = g.k, X = i => g.P[i * 4] * k, Y = i => g.P[i * 4 + 1] * k, Z = i => g.P[i * 4 + 2] * k;
  const oldStyle = RUBBER_SEAL.includes(d.nome) || g.nome === 'interior0' && DASH_END[d.nome];
  const skin = d.skin, depthOf = (x, y, z) => Math.abs(x) < .2 ? 1 : d.sheet(y, z) - Math.abs(x), isInside = (x, y, z) => { const p = skin(y, z); return p - x < DEPTH; };
  const vertexAt = (i, s) => { const n = norm(g.P, g.N, i); return { p: [X(i), Y(i), Z(i)], n, c: [g.C[i * 4], g.C[i * 4 + 1], g.C[i * 4 + 2], g.C[i * 4 + 3]], a: [g.A[i * 4], g.A[i * 4 + 1], g.A[i * 4 + 2], g.A[i * 4 + 3]], f: f(Z(i), Y(i)) }; };
  const midpoint = (a, b, t) => ({ p: a.p.map((v, e) => v + (b.p[e] - v) * t), n: a.n.map((v, e) => v + (b.n[e] - v) * t), c: a.c.map((v, e) => v + (b.c[e] - v) * t), a: a.a });
  const insert = (v, s) => { v.i ??= {}; return v.i[s] ??= V.push({ ...v, s }) - 1; }, tri = (a, b, c, s) => T.push(insert(a, s), insert(b, s), insert(c, s));
  const cut = (A, B, C, s, F = f, n = 0) => {
    const L = [A, B, C], q = [0, 1, 2].map(e => { const a = L[e], b = L[(e + 1) % 3]; return Math.hypot(a.p[1] - b.p[1], a.p[2] - b.p[2]); }), m = Math.max(...q), smallest = Math.min(...L.map(v => Math.abs(v.f)));
    if (m > .06 && smallest < m * .5 && n < 6) { const e = q.indexOf(m), a = L[e], b = L[(e + 1) % 3], c = L[(e + 2) % 3], h = midpoint(a, b, .5); h.f = F(h.p[2], h.p[1], h.p[0]); cut(a, h, c, s, F, n + 1); cut(h, b, c, s, F, n + 1); return; }
    const inner = L.filter(v => v.f < 0).length; if (inner === 3) return tri(A, B, C, s); if (inner === 0) return tri(A, B, C, 0);
    const e = L.findIndex(v => v.f < 0 === (inner === 1)), a = L[e], b = L[(e + 1) % 3], c = L[(e + 2) % 3], ab = midpoint(a, b, a.f / (a.f - b.f)), ac = midpoint(a, c, a.f / (a.f - c.f)), u = inner === 1 ? s : 0, w = inner === 1 ? 0 : s;
    tri(a, ab, ac, u); tri(ab, b, c, w); tri(ab, c, ac, w);
  };
  const smallParts = [], needle = new Set();
  if (!whole) for (const c of groups(g.n, g.I, g.w)) for (const s of [1, 2]) {
    const sg = s === 1 ? 1 : -1, D = c.v.filter(i => X(i) * sg > .2 && f(Z(i), Y(i)) < .003 && isInside(X(i) * sg, Y(i), Z(i)));
    const r = D.length / c.v.length, [a, b] = bounds(g, c), outside = Math.max(a[0] * sg, b[0] * sg) > d.outside + .01 && Math.min(a[0] * sg, b[0] * sg) > d.outside - .16 && a[1] > d.height - .75 && b[2] - a[2] < .5 && a[2] > d.z0;
    if (g.nome === 'interior0' && DASH_END[d.nome] && a[0] < -.2 && b[0] > .2) for (const t of c.t) {
      const q = [0, 1, 2].map(e => g.I[t + e]); if (q.every(i => X(i) * sg > .6 && Y(i) > d.sill + .1 && Y(i) < d.sill + .27) && q.some(i => Z(i) < DASH_END[d.nome])) { needle.add(t); removed.push(t / 3); if (d.nome !== 'palio' && q.some(i => Z(i) > DASH_END[d.nome])) tri(...q.map(i => { const v = vertexAt(i); v.p[2] = Math.max(v.p[2], DASH_END[d.nome]); return v; }), 0); }
    }
    if (!D.length && !outside) continue;
    const fits = b[2] < d.z1 + .04 && a[2] > d.z0 - .11 && b[1] < d.height + .04 && a[1] > d.y0 - .12, isShort = b[2] - a[2] < .4 && b[0] - a[0] < .4;
    const isPanel = fits && r > .3 && b[2] - a[2] > .75 && b[1] - a[1] > .4 && Math.min(a[0] * sg, b[0] * sg) > .5;
    if (isPanel && g.nome === 'interior0') { for (const i of c.v) side[i] = s; continue; }
    if (g.nome === 'interior0') {
      const isShell = a[0] < -.2 && b[0] > .2 && a[2] < d.z0, isTrim = b[2] - a[2] > .8 && b[1] - a[1] < .3 && a[1] > d.y0 + .15 && Math.min(a[0] * sg, b[0] * sg) > .5;
      if (r < .4 && !isShell && !isTrim || !isShell && Math.min(a[0] * sg, b[0] * sg) < .4 && r < .97 || b[2] < d.z0 + .14 && !(b[2] - a[2] < .03 && b[1] - a[1] > .25) || a[1] > d.sill + .27) continue;
      if (Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < .3 && c.v.some(i => skin(Y(i), Z(i)) - X(i) * sg > .10)) { smallParts.push([c, s]); continue; }
    }
    const isFront = a[0] < -.2 && b[0] > .2 && a[2] >= d.z0;
    if (isFront && (g.nome === 'interior0' || g.nome === 'corpo1' && g.A[c.v[0] * 4 + 3] >= 16 && b[1] < d.sill + .35)) continue;
    if (d.nome === 'kombi' && g.nome === 'interior0' && b[1] < d.y0 + .14 || r > .97 && b[1] < d.y0 + .14 && skin(b[1], (a[2] + b[2]) / 2) - Math.max(a[0] * sg, b[0] * sg) > .16) continue;
    if (r > .97 || outside && (r > .3 || (a[2] + b[2]) / 2 < d.z1 + .03)) { for (const i of c.v) side[i] = s; continue; }
    if (r < .01) continue;
    if (g.nome === 'corpo1' && g.A[c.v[0] * 4 + 3] === 17) continue;
    const isWide = Math.min(a[0] * sg, b[0] * sg) < .35; if (g.nome === 'corpo1' && Math.max(a[0] * sg, b[0] * sg) < d.outside - .13 && b[1] < d.sill + .12 && b[2] - a[2] > .3) continue;
    if (g.nome === 'corpo1' && Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < .3 && a[2] > d.z1 - .4 && a[1] > d.sill - .2 && skin((a[1] + b[1]) / 2, (a[2] + b[2]) / 2) - Math.max(a[0] * sg, b[0] * sg) > .12) continue;
    const passes = d.nome === 'corolla' && g.nome.startsWith('corpo') && b[2] - a[2] > .6 && b[1] > d.sill + .3 && isRubber([g.C[c.v[0] * 4], g.C[c.v[0] * 4 + 1], g.C[c.v[0] * 4 + 2]], true) && c.v.some(i => Y(i) > d.sill + .15 && Z(i) < d.z1 + .02 && f(Z(i), Y(i)) > .04);
    if ((fits || isShort) && !isWide && r >= .4 && !passes) { for (const i of c.v) side[i] = s; continue; } if (isShort) continue;
    const mean = D.reduce((t, i) => t - f(Z(i), Y(i)), 0) / D.length; if (mean < .012 && r < .9 && b[1] - a[1] > .35 && (r < .15 || mean < .0005 || FRAMELESS.includes(d.nome))) continue;
    const inner = [], crossing = [], used = new Set(), fp = isFront && d.V && f === d.f ? d.fv : f, isLining = a[0] < -.2 && b[0] > .2 && !g.nome.startsWith('vidro'), margin = y => !withSkin || !HAS_CORNER.includes(d.nome) ? .05 : .05 + .10 * Math.max(0, Math.min(1, (d.sill + .33 - y) / .06)), beyond = (x, y, z) => { const p = depthOf(x, y, z); return !g.nome.startsWith('vidro') && z > d.z1 - .7 && !oldStyle ? Math.min(p - margin(y), Math.max(f(z, y) + .01, p - margin(y) - .16 * Math.max(0, Math.min(1, (d.height - .03 - y) / .05)))) : p - margin(y); }, deep = (z, y, x) => Math.max(f(z, y), beyond(x, y, z));
    for (const t of c.t) {
      if (needle.has(t)) continue; const I = [g.I[t], g.I[t + 1], g.I[t + 2]], q = I.map(i => vertexAt(i)), stay = () => I.forEach(i => used.add(i)); if (q.some(v => v.p[0] * sg < .2)) { stay(); continue; }
      if (fp !== f) for (const v of q) v.f = fp(v.p[2], v.p[1]);
      const m = [0, 1, 2].map(e => (q[0].p[e] + q[1].p[e] + q[2].p[e]) / 3);
      const u = [0, 1, 2].map(e => q[1].p[e] - q[0].p[e]), w = [0, 1, 2].map(e => q[2].p[e] - q[0].p[e]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      const isTop = (g.nome === 'interior0' && q.every(v => v.f < 0) || Math.abs(n[1]) > .7 * Math.hypot(...n)) && m[1] > d.sill + .02 && m[1] < d.sill + .24 && m[2] < d.z1 - (g.nome === 'interior0' ? .15 : .3) && m[2] > d.z0&& skin(m[1], m[2]) - m[0] * sg < (g.nome === 'corpo1' ? .16 : .32);
      if (!isTop && !isInside(m[0] * sg, m[1], m[2])) { stay(); continue; }
      const beyondDoor = (z, y, x) => skin(y, z) - x * sg - DEPTH;
      if (isTop && isLining && g.nome === 'interior0' && DASH_END[d.nome] && q.some(v => beyondDoor(v.p[2], v.p[1], v.p[0]) > 0)) { q.forEach(v => v.f = Math.max(v.f, beyondDoor(v.p[2], v.p[1], v.p[0]))); stay(); crossing.push([t, q, (z, y, x) => Math.max(fp(z, y), beyondDoor(z, y, x))]); continue; }
      const isMetal = isLining && g.A[I[0] * 4 + 3] === 1 && m[2] > d.z1 - .15;
      if (g.nome === 'corpo1' && (isLining || [184, 133].includes(g.A[I[0] * 4])) && m[1] > d.sill + (isMetal ? -.03 : .05) && ![242, 217].includes(g.A[I[0] * 4]) && skin(m[1], m[2]) - m[0] * sg > (isMetal ? .09 : .14)) { stay(); continue; }
      if (g.nome.startsWith('vidro') && a[0] < -.2 && b[0] > .2) { if (Math.abs(n[0]) > .8 * Math.hypot(...n) && f(m[2], m[1]) < .03 || Math.abs(n[0]) > .5 * Math.hypot(...n) && f(m[2], m[1]) < .012) inner.push([t, I, q]); else stay(); continue; }
      const isCorner = m[2] > d.z1 - .4 && !oldStyle;
      if ((isLining || !isFront && !g.nome.startsWith('vidro') && isCorner) && m[1] > d.sill + (isCorner ? .12 : .15)) {
        const w = q.map(v => beyond(...v.p)); if (Math.min(...w) >= 0 || q.every(v => v.f >= 0) && Math.min(...q.map(v => v.f)) > .06) { stay(); continue; }
        if (Math.max(...w) > -.002 || Math.max(...q.map(v => v.p[2])) > d.z1 - .7 && !oldStyle) { q.forEach((v, e) => v.f = Math.max(v.f, w[e])); stay(); crossing.push([t, q, deep]); continue; }
      }
      const isFlush = skin(m[1], m[2]) - m[0] * sg < .05;
      if (!isFlush && !isTop && (skin(m[1], m[2]) - m[0] * sg > .12 || Math.abs(n[0]) < .5 * Math.hypot(...n) || m[1] < d.y0 + .05)) { stay(); continue; }
      const largest = Math.max(...[0, 1, 2].map(e => Math.hypot(q[e].p[1] - q[(e + 1) % 3].p[1], q[e].p[2] - q[(e + 1) % 3].p[2]))), nd = q.filter(v => v.f < 0).length, near = Math.min(...q.map(v => Math.abs(v.f))) < largest * .3 && largest > .06;
      if (nd === 3 && !near) inner.push([t, I, q]); else if (nd === 0 && !near) stay(); else { stay(); crossing.push([t, q, fp]); }
    }
    for (const [t, I, q] of inner) if (I.some(i => used.has(i))) { removed.push(t / 3); tri(...q, s); } else for (const i of I) side[i] = s;
    for (const [t, q, F] of crossing) { removed.push(t / 3); cut(...q, s, F); }
  }
  if (!whole && !g.nome.startsWith('vidro')) {
    const S = new Set(removed), L = [], parent = new Map(), find = c => { while (parent.get(c) !== c) c = parent.get(c); return c; }, keyOf = p => p.map(v => Math.round(v * 2000)).join();
    for (const c of groups(g.n, g.I, g.w)) { const [a, b] = bounds(g, c); if (a[0] > -.2 || b[0] < .2) continue; for (const t of c.t) if (!S.has(t / 3) && !side[g.I[t]]) L.push({ t, q: [0, 1, 2].map(e => vertexAt(g.I[t + e])) }); }
    for (let t = 0; t < T.length; t += 3) if (!V[T[t]].s) L.push({ newAt: t, q: [V[T[t]], V[T[t + 1]], V[T[t + 2]]] });
    for (const o of L) { const k = o.q.map(v => keyOf(v.p)); o.k = k[0]; for (const c of k) if (!parent.has(c)) parent.set(c, c); parent.set(find(k[1]), find(k[0])); parent.set(find(k[2]), find(k[0])); }
    const I = new Map(); for (const o of L) { const r = find(o.k); if (I.has(r)) I.get(r).push(o); else I.set(r, [o]); }
    for (const G of I.values()) { const p = G.length > 400 ? [] : G.flatMap(o => o.q.map(v => v.p)); if (!p.length) continue; const s = p[0][0] > 0 ? 1 : 2, extent = [0, 1, 2].map(e => Math.max(...p.map(v => v[e])) - Math.min(...p.map(v => v[e])));
      if (Math.max(...extent) > .2 || !p.every(v => Math.abs(v[0]) > .4 && v[1] > d.sill + .1 && v[1] < d.sill + .45 && v[2] > d.z1 - .5 && f(v[2], v[1]) < .003)) continue;
      for (const o of G) if (o.newAt === undefined) { removed.push(o.t / 3); tri(...o.q, s); } else for (let e = 0; e < 3; e++) T[o.newAt + e] = V.push({ ...o.q[e], s, i: undefined }) - 1; }
  }
  if (withSkin) for (const c of groups(g.n, g.I, g.w)) if (c.t.length <= 4 && side[c.v[0]] && isRubber([g.C[c.v[0] * 4], g.C[c.v[0] * 4 + 1], g.C[c.v[0] * 4 + 2]])) { const [a, b] = bounds(g, c); if (a[1] > d.sill + .1 && b[2] - a[2] > .02 && f((a[2] + b[2]) / 2, (a[1] + b[1]) / 2) < -.03) { for (const t of c.t) removed.push(t / 3); if (process.env.VE) console.log('scrap', d.nome, a.map(v => v.toFixed(2)).join(), b.map(v => v.toFixed(2)).join()); } }
  if (smallParts.length) {
    const fixed = [], moving = []; for (const c of groups(g.n, g.I, g.w)) { const [a, b] = bounds(g, c); if (Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]) < .4) continue; for (const t of c.t) (side[g.I[t]] ? moving : fixed).push(t); }
    const distanceFrom = (L, i) => { let m = .3; for (const t of L) m = Math.min(m, distanceToTriangle([X(i), Y(i), Z(i)], [0, 1, 2].map(e => { const j = g.I[t + e]; return [X(j), Y(j), Z(j)]; }))); return m; };
    for (const [c, s] of smallParts) { const K = c.v.filter((_, i) => i % Math.ceil(c.v.length / 12) === 0), [a, b] = bounds(g, c), isNear = t => [X, Y, Z].every((q, e) => { const v = [q(g.I[t]), q(g.I[t + 1]), q(g.I[t + 2])]; return Math.min(...v) < b[e] + .1 && Math.max(...v) > a[e] - .1; }), m = L => { const V = L.filter(isNear); return K.reduce((t, i) => t + distanceFrom(V, i), 0); }; if (m(moving) <= m(fixed)) for (const i of c.v) side[i] = s; }
  }
  if (withSkin && d.V) {
    const trim = (A, B, C, measure, R, F, n = 0) => {
      const L = [A, B, C].map(v => ({ ...v, i: undefined, h: measure(v.p) })), q = [0, 1, 2].map(e => Math.hypot(...L[e].p.map((v, k) => v - L[(e + 1) % 3].p[k]))), m = Math.max(...q), outside = L.filter(v => v.h < 0).length;
      if (m > .03 && n < 6 && Math.min(...L.map(v => Math.abs(v.h))) < m) { const e = q.indexOf(m), a = L[e], b = L[(e + 1) % 3], c = L[(e + 2) % 3], x = midpoint(a, b, .5); trim(a, x, c, measure, R, F, n + 1); trim(x, b, c, measure, R, F, n + 1); return; }
      if (!outside) return R.push(L); if (outside === 3) return F.push(L);
      const e = L.findIndex(v => v.h < 0 === (outside === 1)), a = L[e], b = L[(e + 1) % 3], c = L[(e + 2) % 3], ab = midpoint(a, b, a.h / (a.h - b.h)), ac = midpoint(a, c, a.h / (a.h - c.h)), [alone, pair] = outside === 1 ? [F, R] : [R, F]; alone.push([a, ab, ac]); pair.push([ab, b, c], [ab, c, ac]);
    };
    const isSuspect = q => isRubber(q[0].c) && q.every(v => Math.abs(v.p[0]) > .35 && v.p[1] > d.sill + .08 && v.p[2] > d.z0 - .1);
    const l = p => signedDistance(d.V, p[2], p[1]), added = [], tryTrim = (q, s) => {
      if (!isSuspect(q)) return false; const R = [], F = [], P = []; trim(...q, p => l(p) - (s || whole ? .003 : .022), R, F); if (!F.length) return false;
      for (const t of R) added.push([t, s]); if (!s && !whole) { for (const t of F) trim(...t, p => l(p) - .001, P, []); for (const t of P) added.push([t, t[0].p[0] > 0 ? 1 : 2]); } return true; };
    for (let t = T.length - 3; t >= 0; t -= 3) if (tryTrim([V[T[t]], V[T[t + 1]], V[T[t + 2]]], V[T[t]].s)) T.splice(t, 3);
    const S = new Set(removed); for (const c of groups(g.n, g.I, g.w)) { const [a, b] = bounds(g, c); if (a[0] > -.2 || b[0] < .2 || a[2] < d.z0) continue; for (const t of c.t) if (!S.has(t / 3) && tryTrim([0, 1, 2].map(e => vertexAt(g.I[t + e])), side[g.I[t]])) removed.push(t / 3); }
    for (const [t, s] of added) tri(...t, s);
  }
  if (withSkin && !whole && d.nome === 'escort') { const S = new Set(removed); for (let t = 0; t < g.I.length; t += 3) { const I = [g.I[t], g.I[t + 1], g.I[t + 2]]; if (g.C[I[0] * 4] === 38 && !S.has(t / 3) && !side[I[0]] && I.every(i => Math.abs(X(i)) > .7 && Y(i) > d.sill + .1 && Y(i) < d.sill + .16 && Z(i) > d.z1 - .1 && Z(i) < d.z1)) { removed.push(t / 3); tri(...I.map(i => vertexAt(i)), X(I[0]) > 0 ? 1 : 2); } } }
  if (withSkin && !whole && HAS_PILLAR_FOOT.includes(d.nome)) for (let t = 0; t < T.length; t += 3) { const q = [V[T[t]], V[T[t + 1]], V[T[t + 2]]]; const isEscort = d.nome === 'escort'; if (q[0].s || q[0].c.slice(0, 3).map(Math.round).join() !== (isEscort ? '38,39,42' : '228,231,234') || !q.every(v => v.p[1] < d.sill + (isEscort ? .22 : .13) && v.p[2] > d.z1 - .4 && v.p[2] < d.z1 - (isEscort ? 0 : .1))) continue; const s = q[0].p[0] > 0 ? 1 : 2; for (let e = 0; e < 3; e++) T[t + e] = V.push({ ...q[e], s, i: undefined }) - 1; }
  if (d.nome === 'p307' && g.nome.startsWith('vidro')) for (const s of [1, 2]) {
    const S = new Set(removed), E = new Map(), k3 = p => p.map(v => Math.round(v * 1000)).join(), addEdges = q => { for (let e = 0; e < 3; e++) { const a = q[e], b = q[(e + 1) % 3], c = [k3(a.p), k3(b.p)].sort().join('|'), o = E.get(c); if (o) o.n++; else E.set(c, { n: 1, a, b }); } };
    for (let t = 0; t < g.I.length; t += 3) if (!S.has(t / 3) && side[g.I[t]] === s) addEdges([0, 1, 2].map(e => vertexAt(g.I[t + e])));
    for (let t = 0; t < T.length; t += 3) if (V[T[t]].s === s) addEdges([V[T[t]], V[T[t + 1]], V[T[t + 2]]]);
    const P = new Map(); for (const o of E.values()) if (o.n === 1) for (const v of [o.a, o.b]) if (v.p[1] > .97 && v.p[1] < 1.22 && Math.abs(v.p[2] - .45 - (1.19 - v.p[1]) * .31) < .024) P.set(k3(v.p), v);
    for (const [from, to] of [[1.15, 1.22], [1.005, 1.15], [.97, 1.005]]) {
      const L = [...P.values()].filter(v => v.p[1] >= from && v.p[1] < to); if (L.length < 4) continue;
      const sideOf = v => v.p[2] - .45 - (1.19 - v.p[1]) * .31, A = L.filter(v => sideOf(v) < 0).sort((a, b) => a.p[1] - b.p[1]), B = L.filter(v => sideOf(v) >= 0).sort((a, b) => a.p[1] - b.p[1]);
      for (let i = 0, j = 0; i < A.length - 1 || j < B.length - 1;) { const goUp = j >= B.length - 1 || i < A.length - 1 && A[i + 1].p[1] < B[j + 1].p[1], q = goUp ? [A[i], A[++i], B[j]] : [A[i], B[j + 1], B[j++]]; T.push(...q.map(v => V.push({ ...v, s, i: undefined }) - 1)); }
    }
  }
  const S = new Set(removed), ofCar = !withSkin || whole ? [] : [...Array.from({ length: g.I.length / 3 }, (_, t) => t).filter(t => !S.has(t) && !side[g.I[t * 3]]).map(t => [0, 1, 2].map(e => { const i = g.I[t * 3 + e]; return [X(i), Y(i), Z(i)]; })), ...Array.from({ length: T.length / 3 }, (_, t) => [0, 1, 2].map(e => V[T[t * 3 + e]])).filter(q => !q[0].s).map(q => q.map(v => v.p))].filter(q => Math.max(...q.map(p => p[1])) > d.sill && Math.max(...q.map(p => p[2])) > d.z1 - .8);
  const isLoose = p => !ofCar.some(q => p.every((v, e) => Math.min(q[0][e], q[1][e], q[2][e]) < v + .03 && Math.max(q[0][e], q[1][e], q[2][e]) > v - .03) && distanceToTriangle(p, q) < .03);
  if (withSkin && !whole) for (const s of [1, 2]) {
    const sg = s === 1 ? 1 : -1, L = d.P, color = [255, 255, 255, 150], metal = [90, 0, 255, 1], pt = []; const n = L.length, cx = L.reduce((t, p) => t + p[0], 0) / n, winding = Math.sign(L.reduce((t, p, i) => t + p[0] * L[(i + 1) % n][1] - p[1] * L[(i + 1) % n][0], 0));
    const depthAt = (a, b, depth) => { const L = [0, .25, .5, .75, 1].map(u => { const p = a.map((v, e) => v + (b[e] - v) * u); for (let t = 0; t < depth; t += .002) if (d.isVisible(sg * (p[0] - t), p[1], p[2])) return Math.max(0, t - .004); return depth; }); return [Math.min(L[0], L[1], L[2]), Math.min(L[2], L[3], L[4])]; };
    const F = []; for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.max(1, Math.ceil(l / .06)); for (let e = 0; e < q; e++) F.push([a[0] + (b[0] - a[0]) * e / q, a[1] + (b[1] - a[1]) * e / q]); }
    for (let i = 0; i < F.length; i++) { const a = F[i], b = F[(i + 1) % F.length], mz = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (d.V && my > d.top - .12 && f(mz, my + .03) < 0 || d.nome === 'kombi' && mz > 1.8 && my > d.sill || d.nome === 'santana' && mz > d.z1 - .3 && my > d.top - .06) continue;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nz = winding * (b[1] - a[1]) / l, ny = -winding * (b[0] - a[0]) / l;
      const isFoot = HAS_PILLAR_FOOT.includes(d.nome) && my > d.sill + .04 && my < d.sill + .16 && mz > d.z1 - .4 && mz < d.z1 - (d.nome === 'escort' ? 0 : .1), isTip = d.nome === 'p307' && my > 1.2 && mz > -.3;
      for (const [which, o, depth] of [[s, -.0025, my > d.top - .4 && !d.V && d.top > 1.12 && my > 1.0 ? .035 : .075], [0, .0025, .10]]) {
        if (!which && (isFoot || isTip)) continue;
        const dir = which ? 1 : -1, [A, B] = [a, b].map(p => [d.sheet(p[1], p[0]) - .004, p[1] + ny * o, p[0] + nz * o]), [ta, tb] = my < d.sill ? [depth, depth] : depthAt(A, B, depth); if (!ta && !tb || !which && my > d.sill + .1 && my < d.sill + .45 && mz > d.z1 - .5 && (Math.max(ta, tb) < .014 || !d.hasSheet(my + ny * .012, mz + nz * .012, (A[0] + B[0]) / 2)) || !which && my > d.sill + .1 && mz > d.z1 - .75 && my < d.top - .015 && (d.nome === 'd20' || isLoose([sg * (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2]))) continue;
        const v = [[A, 0], [B, 0], [B, tb], [A, ta]].map(([p, t]) => ({ p: [sg * (p[0] - t), p[1], p[2]], n: [0, ny * dir, nz * dir], c: color, a: metal }));
        const o3 = sg * winding * dir > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; const id = v.map(q => V.push({ ...q, s: which }) - 1); T.push(...o3.map(q => id[q])); } }
  }
  return { side, removed: [...new Set(removed)].sort((a, b) => a - b), V, T };
}
const isRubber = (c, black) => (black ? ['12,12,13', '8,9,10', '42,43,46', '38,39,42'] : ['8,9,10', '42,43,46', '228,231,234']).includes(c.slice(0, 3).map(Math.round).join());
function distanceToTriangle(p, [a, b, c]) {
  const m = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2], d = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]], u = d(b, a), v = d(c, a), w = d(p, a), uu = m(u, u), uv = m(u, v), vv = m(v, v), wu = m(w, u), wv = m(w, v), D = uu * vv - uv * uv, s = (vv * wu - uv * wv) / D, t = (uu * wv - uv * wu) / D;
  if (D > 1e-14 && s >= 0 && t >= 0 && s + t <= 1) return Math.hypot(w[0] - u[0] * s - v[0] * t, w[1] - u[1] * s - v[1] * t, w[2] - u[2] * s - v[2] * t);
  return Math.min(...[[a, b], [b, c], [c, a]].map(([i, j]) => { const e = d(j, i), o = d(p, i), h = Math.max(0, Math.min(1, m(o, e) / (m(e, e) || 1))); return Math.hypot(o[0] - e[0] * h, o[1] - e[1] * h, o[2] - e[2] * h); }));
}
export function skinOf(d) {
  const M = new Map(), h = .02, g = d.c0, c = (y, z) => Math.round(y / h) * 1000 + Math.round(z / h) + 500; let outside = 0;
  for (let t = 0; t < g.I.length; t += 3) { const q = [0, 1, 2].map(e => [0, 1, 2].map(k => g.P[g.I[t + e] * 4 + k] * g.k)); if (q[0][0] < .3 || ![1, 0, 5, 14].includes(g.A[g.I[t] * 4 + 3])) continue; const l = Math.max(...[0, 1, 2].map(e => Math.hypot(q[e][1] - q[(e + 1) % 3][1], q[e][2] - q[(e + 1) % 3][2]))), n = Math.max(1, Math.ceil(l / h * 1.5)); for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, w = j / n, p = [0, 1, 2].map(k => q[0][k] * (1 - u - w) + q[1][k] * u + q[2][k] * w), e = c(p[1], p[2]); if (p[0] < d.S.hx + .02) M.set(e, Math.max(M.get(e) ?? 0, p[0])); } }
  const X = d.P.map(p => M.get(c(p[1], p[0])) ?? 0); outside = Math.max(...X);
  return [(y, z) => { for (let r = 0; r < 5; r++) { let m = 0; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) m = Math.max(m, M.get(c(y + a * h, z + b * h)) ?? 0); if (m) return m; } return d.S.hx - .03; }, outside];
}
function sheetOf(d) {
  const g = d.c0, T = []; for (const q of groups(g.n, g.I, g.w)) { const [a, b] = bounds(g, q); if (b[1] - a[1] < .4 && b[2] - a[2] < .5) continue; for (const t of q.t) for (let e = 0; e < 3; e++) for (let k = 0; k < 3; k++) T.push(g.P[g.I[t + e] * 4 + k] * g.k); }
  const A = buildTree(Float32Array.from(T)), ray = (y, z) => 1.5 - castRay(A, 1.5, y, z, -1, 0, 0, 1.2); d.hasSheet = (y, z, x) => Math.abs(ray(y, z) - x) < .018;
  return (y, z) => { const x = ray(y, z), p = d.skin(y, z); return Math.abs(x - p) < .06 ? x : p; };
}
function sillOf(d) {
  const g = d.v0, L = groups(g.n, g.I, g.w).map(c => bounds(g, c)).filter(([a, b]) => a[0] > .3 && b[2] - a[2] > .3 && (a[2] + b[2]) / 2 > d.z0 && (a[2] + b[2]) / 2 < d.z1); return L.length ? Math.min(...L.map(([a]) => a[1])) : d.top - .5;
}
function viewOf(d) {
  const T = []; for (const g of [d.c0, openPiece(d.nome + '.perto.bin', 'interior0')]) if (g) for (const i of g.I) T.push(g.P[i * 4] * g.k, g.P[i * 4 + 1] * g.k, g.P[i * 4 + 2] * g.k);
  const A = buildTree(Float32Array.from(T)), [x, y, z] = readVehicle(d.nome + '.perto.bin').J.vivo.olho, L = FROTA[d.nome].lugares, eyes = [];
  for (const l of L) for (const [a, b, c] of [[0, 0, 0], [.08, 0, 0], [-.08, 0, 0], [0, .04, 0], [0, -.12, 0], [0, 0, .12], [0, 0, -.10]]) eyes.push([Math.sign(l.em[0]) * x + a, y + b, z + l.em[2] - L[0].em[2] + c]);
  return (px, py, pz) => eyes.some(o => { const u = [o[0] - px, o[1] - py, o[2] - pz], m = Math.hypot(...u); return castRay(A, px, py, pz, u[0] / m, u[1] / m, u[2] / m, m) >= m; });
}
const RUBBER_SEAL = ['santana', 'passat'];
const SWEEP = { rua: ['.bin', ['corpo1', 'vidro1']], perto: ['.perto.bin', ['corpo0', 'interior0', 'vidro0']] };
export function door(name, which) {
  const d = outlineDoor(name); [d.skin, d.outside] = skinOf(d); d.sheet = sheetOf(d); d.isVisible = viewOf(d); d.sill = sillOf(d) - .12; const pieces = {}; const [f, L] = SWEEP[which]; for (const q of [...L, ...(which === 'rua' && RUBBER_SEAL.includes(name) ? ['inteiro1'] : [])]) { const g = openPiece(name + f, q), i = q.startsWith('inteiro'); if (g) pieces[q] = { g, ...cutPiece(d, g, i || q.startsWith('corpo'), i) }; }
  const zd = d.z1 - .015; return { d, pecas: pieces, eixo: [d.skin(d.y0 + .35, zd) - .035, zd], span: [d.z0, d.z1, d.y0, d.height] };
}

function runs(n, valueAt) { const R = []; for (let i = 0; i < n; i++) { const v = valueAt(i); if (v) if (R.length && R.at(-1)[2] === v && R.at(-1)[0] + R.at(-1)[1] === i) R.at(-1)[1]++; else R.push([i, 1, v]); } return R; }
export function pack(name, which) {
    const U = [], p = door(name, which), J = { eixo: p.eixo.map(v => +v.toFixed(4)), vao: p.span.map(v => +v.toFixed(3)), pecas: {} };
    for (const [q, { g, side, removed, V, T }] of Object.entries(p.pecas)) {
      const start = U.length, a = runs(g.n, i => side[i]), S = new Set(removed), b = runs(g.I.length / 3, i => S.has(i) ? 1 : 0), w = Math.floor(1 / g.k + .5) & 65535, s16 = v => Math.max(-32767, Math.min(32767, Math.round(v))) & 65535;
      for (const [i, n, l] of a) U.push((i | l << 30) >>> 0, n); for (const [i, n] of b) U.push(i, n);
      const unique = new Map(), renumber = [], P = [], u8 = v => Math.max(0, Math.min(255, Math.round(v)));
      for (const v of V) { const l = Math.hypot(...v.n) || 1, n = v.n.map(x => Math.round(x / l * 127) & 255), t = [(s16(v.p[0] / g.k) | s16(v.p[1] / g.k) << 16) >>> 0, (s16(v.p[2] / g.k) | w << 16) >>> 0, (u8(v.c[0]) | u8(v.c[1]) << 8 | u8(v.c[2]) << 16 | u8(v.c[3]) << 24) >>> 0, (n[0] | n[1] << 8 | n[2] << 16 | v.a[3] << 24) >>> 0, (v.a[0] | v.a[1] << 8 | v.a[2] << 16 | v.s << 24) >>> 0], c = t.join(); let i = unique.get(c); if (i === undefined) { unique.set(c, i = P.length); P.push(t); } renumber.push(i); }
      const I = []; for (let t = 0; t < T.length; t += 3) { const [x, y, z] = [renumber[T[t]], renumber[T[t + 1]], renumber[T[t + 2]]]; if (x !== y && y !== z && x !== z) I.push(x, y, z); }
      for (let c = 0; c < 5; c++) for (const t of P) U.push(t[c]); U.push(...I); J.pecas[q] = [start, a.length, b.length, P.length, I.length];
    }
    console.log(name, Object.entries(J.pecas).map(([q, v]) => `${q} ${v[3]}/${v[4] / 3}`).join(' '));
  const j = Buffer.from(JSON.stringify(J)), f = Buffer.alloc((4 - j.length % 4) % 4, 32), t = Buffer.alloc(4); t.writeUInt32LE(j.length + f.length); return Buffer.concat([t, j, f, Buffer.from(Uint32Array.from(U).buffer)]);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const folder = new URL('../../game/blood/portas/', import.meta.url); fs.mkdirSync(folder, { recursive: true }); let t = 0;
  for (const k of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(FROTA).filter(k => !FROTA[k].moto)) for (const [q, suffix] of [['rua', '.bin'], ['perto', '.perto.bin']]) { const z = gzipSync(pack(k, q), { level: 9 }); fs.writeFileSync(new URL(k + suffix, folder), z); t += z.length; } console.log((t / 1e6).toFixed(2), 'MB on disk');
}
