const { sqrt, abs, min, max, sin, cos, atan2, hypot, PI } = Math;
export const PELVIS = 0, BELLY = 1, CHEST = 2, HEAD = 3, UPPER_ARM_L = 4, FOREARM_L = 5, UPPER_ARM_R = 6, FOREARM_R = 7, THIGH_L = 8, SHIN_L = 9, FOOT_L = 10, THIGH_R = 11, SHIN_R = 12, FOOT_R = 13;
export const PART_COUNT = 14, JOINT_COUNT = 13, SPHERE_COUNT = 23;
const MASS = [11, 9, 17, 5.5, 2.2, 1.7, 2.2, 1.7, 8.5, 3.4, 1.2, 8.5, 3.4, 1.2];
const INERTIA = [.12, .075, .22, .034, .020, .018, .020, .018, .135, .052, .009, .135, .052, .009];
export const PARENT = [0, 1, 2, 2, 4, 2, 6, 0, 8, 9, 0, 11, 12], CHILD = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const un = (x, y, z) => { const l = hypot(x, y, z); return [x / l, y / l, z / l]; };
const SPINE = { b: [0, 1, 0], c: un(0, 1, .20), swingLimit: .40, twistLimit: .30 }, SHOULDER = s => ({ b: [0, -1, 0], c: un(.70 * s, -.30, .65), swingLimit: 1.70, twistLimit: 1.15 }), HIPS = s => ({ b: [0, -1, 0], c: un(.17 * s, -.68, .71), swingLimit: 1.05, twistLimit: .55 }), ANKLE = { b: [0, 0, 1], c: un(0, -.30, .95), swingLimit: .55, twistLimit: .25 }, ELBOW = { de: -2.45, ate: -.03 }, KNEE = { de: .03, ate: 2.35 };
export const JOINT_LIMIT = [SPINE, SPINE, { b: [0, 1, 0], c: un(0, 1, .12), swingLimit: .72, twistLimit: .95 }, SHOULDER(1), ELBOW, SHOULDER(-1), ELBOW, HIPS(1), KNEE, ANKLE, HIPS(-1), KNEE, ANKLE];
const BRAKE = [9, 9, 1.6, 2.2, 1.1, 2.2, 1.1, 6.5, 3.2, .7, 6.5, 3.2, .7];

let X = 0, Y = 0, Z = 0;
function wheel(q, i, x, y, z) { const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], u = 2 * (b * z - c * y), v = 2 * (c * x - a * z), t = 2 * (a * y - b * x); X = x + w * u + b * t - c * v; Y = y + w * v + c * u - a * t; Z = z + w * t + a * v - b * u; }
function spin(q, i, x, y, z) {
  x *= .5; y *= .5; z *= .5; const a = q[i], b = q[i + 1], c = q[i + 2], w = q[i + 3], A = a + x * w + y * c - z * b, B = b + y * w + z * a - x * c, C = c + z * w + x * b - y * a, D = w - x * a - y * b - z * c, l = 1 / sqrt(A * A + B * B + C * C + D * D); q[i] = A * l; q[i + 1] = B * l; q[i + 2] = C * l; q[i + 3] = D * l;
}
export function quatRot(e, x, y, z) { const l = hypot(x, y, z) || 1, s = sin(e / 2) / l; return [x * s, y * s, z * s, cos(e / 2)]; }
export function quatVezes(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
export function quatBase(o, i, ax, ay, az, bx, by, bz) {
  const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, t = ax + by + cz; let x, y, z, w;
  if (t > 0) { const s = .5 / sqrt(t + 1); w = .25 / s; x = (bz - cy) * s; y = (cx - az) * s; z = (ay - bx) * s; } else if (ax > by && ax > cz) { const s = 2 * sqrt(1 + ax - by - cz); w = (bz - cy) / s; x = .25 * s; y = (bx + ay) / s; z = (cx + az) / s; } else if (by > cz) { const s = 2 * sqrt(1 + by - ax - cz); w = (cx - az) / s; x = (bx + ay) / s; y = .25 * s; z = (cy + bz) / s; } else { const s = 2 * sqrt(1 + cz - ax - by); w = (ay - bx) / s; x = (cx + az) / s; y = (cy + bz) / s; z = .25 * s; }
  const l = 1 / hypot(x, y, z, w); o[i] = x * l; o[i + 1] = y * l; o[i + 2] = z * l; o[i + 3] = w * l;
}

function pose([ba, pe, ca], [of, ol], co, [qf, ql], jo, to) {
  const P = new Float64Array(JOINT_COUNT * 4), p = (j, q) => P.set(q, j * 4), rx = a => quatRot(a, 1, 0, 0), rz = a => quatRot(a, 0, 0, 1); p(0, rx(ba)); p(1, rx(pe)); p(2, rx(ca)); for (const [s, o, q] of [[1, 3, 7], [-1, 5, 10]]) { p(o, quatVezes(rx(-of), rz(s * ol))); p(o + 1, rx(-co)); p(q, quatVezes(rx(-qf), rz(s * ql))); p(q + 1, rx(jo)); p(q + 2, rx(to)); } return P;
}
export const POSE = {
  voa: pose([.10, .12, .22], [1.25, .50], .85, [.60, .14], .80, .30),
  curlUp: pose([.20, .22, .42], [1.95, .22], 2.0, [1.00, .10], 1.35, .35),
  ragdoll: pose([.03, .03, .05], [.12, .42], .40, [.16, .15], .28, .45),
};
const FORCE = [3.2, 3.2, .55, 1, .7, 1, .7, 2.6, 1.5, .25, 2.6, 1.5, .25];

const PAIRS = [[10, 2], [10, 3], [10, 0], [14, 2], [14, 3], [14, 1], [9, 2], [13, 2], [10, 6], [14, 6], [10, 14], [15, 19], [16, 20], [17, 21], [18, 22], [17, 20], [21, 16], [10, 15], [14, 19]].flat();

export function skeleton(J, hand, h) {
  const j = i => [J[i * 3], J[i * 3 + 1], J[i * 3 + 2]], cm = new Float64Array(PART_COUNT * 3), p = (i, x, y, z) => { cm[i * 3] = x; cm[i * 3 + 1] = y; cm[i * 3 + 2] = z; }, middle = (a, b, t) => { const A = j(a), B = j(b); p(a, A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
  const [, q] = j(THIGH_L), [, b] = j(BELLY), [, t] = j(CHEST), [, c] = j(HEAD); p(PELVIS, 0, q + .03, .005); p(BELLY, 0, (b + t) / 2, .01); p(CHEST, 0, t + (c - t) * .28, .005); p(HEAD, 0, c + .085, .035);
  middle(UPPER_ARM_L, FOREARM_L, .5); middle(UPPER_ARM_R, FOREARM_R, .5); middle(THIGH_L, SHIN_L, .45); middle(THIGH_R, SHIN_R, .45); middle(SHIN_L, FOOT_L, .45); middle(SHIN_R, FOOT_R, .45);
  for (const [a, m] of [[FOREARM_L, hand], [FOREARM_R, hand]]) { const A = j(a); p(a, A[0], A[1] - m * .55, A[2]); } for (const a of [FOOT_L, FOOT_R]) { const A = j(a); p(a, A[0], A[1] - .045, A[2] + .055); }
  const an = new Float64Array(JOINT_COUNT * 6); for (let k = 0; k < JOINT_COUNT; k++) for (let e = 0; e < 3; e++) { an[k * 6 + e] = J[CHILD[k] * 3 + e] - cm[PARENT[k] * 3 + e]; an[k * 6 + 3 + e] = J[CHILD[k] * 3 + e] - cm[CHILD[k] * 3 + e]; }
  const L = [], e = (i, x, y, z, r, de) => L.push([i, x, y, z, r, de]), g = h ? 1 : .92, side = (a, f) => { const A = j(a); return [A[0], A[1] - f, A[2]]; };
  e(PELVIS, .072, q + .02, 0, .115 * g, -1); e(PELVIS, -.072, q + .02, 0, .115 * g, 0); e(BELLY, 0, (b + t) / 2, .008, .124 * g, 0); e(CHEST, 0, t + .02, 0, .128 * g, 2); e(CHEST, .082, t + (c - t) * .42, -.005, .108 * g, 3); e(CHEST, -.082, t + (c - t) * .42, -.005, .108 * g, 3); e(HEAD, 0, c + .115, .032, .098, 3);
  for (const [B, A, s] of [[UPPER_ARM_L, FOREARM_L, 4], [UPPER_ARM_R, FOREARM_R, 5]]) { const n = L.length, a = j(A); e(B, ...j(B), h ? .066 : .054, s); e(B, a[0], a[1] + .10, a[2], h ? .052 : .042, n); e(A, a[0], a[1], a[2], .042, n); e(A, a[0], a[1] - hand, a[2] + .01, .036, n + 2); }
  for (const [C, N, P, s] of [[THIGH_L, SHIN_L, FOOT_L, 0], [THIGH_R, SHIN_R, FOOT_R, 1]]) { const n = L.length, a = j(N), t = j(P), k = j(C); e(C, k[0], (k[1] + a[1]) / 2, k[2], h ? .078 : .074, s); e(C, a[0], a[1] + .01, a[2] + .008, .058, n); e(P, t[0], t[1] - .042, t[2] - .035, .044, n + 1); e(P, t[0], t[1] - .058, t[2] + .135, .030, n + 2); }
  const es = { parte: new Int32Array(SPHERE_COUNT), de: new Int32Array(SPHERE_COUNT), o: new Float64Array(SPHERE_COUNT * 3), r: new Float64Array(SPHERE_COUNT) }; L.forEach(([i, x, y, z, r, de], n) => { es.parte[n] = i; es.de[n] = de; es.r[n] = r; es.o[n * 3] = x - cm[i * 3]; es.o[n * 3 + 1] = y - cm[i * 3 + 1]; es.o[n * 3 + 2] = z - cm[i * 3 + 2]; });
  const root = new Float64Array(3); for (let k = 0; k < 3; k++) root[k] = J[k] - cm[k]; return { J, cm, an, es, raiz: root };
}

const MC = 128, cb = new Int32Array(MC), ce = new Int32Array(MC), cr = new Float64Array(MC * 3), cn = new Float64Array(MC * 3), cs = new Float64Array(MC * 3), cl = new Float64Array(MC), cv = new Float64Array(MC), cm_ = new Float64Array(MC), cq = new Float64Array(MC); let nc = 0;
const VMAX = 42, WMAX = 38, PUSH_OUT = 2.2;
const MT = 160, POR = 14;

export class Ragdoll {
  constructor(leftSide, s = 1, seed = .5) {
    this.e = leftSide; this.s = s; const P = PART_COUNT; this.x = new Float64Array(P * 3); this.q = new Float64Array(P * 4); this.v = new Float64Array(P * 3); this.w = new Float64Array(P * 3); this.px = new Float64Array(P * 3); this.pq = new Float64Array(P * 4); this.im = new Float64Array(P); this.ii = new Float64Array(P);
    for (let i = 0; i < P; i++) { this.im[i] = 1 / (MASS[i] * s * s * s); this.ii[i] = 1 / (INERTIA[i] * s ** 5); this.q[i * 4 + 3] = 1; }
    this.an = leftSide.an.map(a => a * s); this.eo = leftSide.es.o.map(a => a * s); this.er = leftSide.es.r.map(a => a * s); this.ep = leftSide.es.parte; this.ede = leftSide.es.de;
    this.goalPoint = new Float64Array(JOINT_COUNT * 4); for (let j = 0; j < JOINT_COUNT; j++) this.goalPoint[j * 4 + 3] = 1; this.k = new Float64Array(JOINT_COUNT); this.fr = new Float64Array(JOINT_COUNT); this.tor = JOINT_LIMIT.map(l => { if (!l.c) return null; const [bx, by, bz] = l.b, [cx, cy, cz] = l.c, d = 1 + bx * cx + by * cy + bz * cz, q = [by * cz - bz * cy, bz * cx - bx * cz, bx * cy - by * cx, d], n = hypot(...q); wheel(q.map(v => v / n), 0, bz ? 0 : 1, bz ? 1 : 0, 0); return [X, Y, Z]; });
    let a = Math.floor(seed * 4294967295) >>> 0; this.randomNext = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; this.jeito = Float64Array.from({ length: JOINT_COUNT }, () => .65 + this.randomNext() * .7);
    this.vale = 0; this.t = 0; this.ar = 0; this.quietTime = 0; this.dorme = 0; this.touchState = 0; this.baque = 0; this.hitPart = -1; this.vivo = 1; this.tonus = 1; this.c = new Float64Array(SPHERE_COUNT * 3);
    this.T = new Float64Array(MT * 9); this.TN = new Float64Array(MT * 3); this.nt = 0; this.lt = new Int32Array(SPHERE_COUNT * POR); this.ll = new Int8Array(SPHERE_COUNT * POR); this.ln = new Int32Array(SPHERE_COUNT); this.gh = new Float64Array(SPHERE_COUNT).fill(-1e9); this.gn = new Float64Array([0, 1, 0]); this.gx = new Float64Array(SPHERE_COUNT * 2); this.agua = -1e9;
  }
  meio() { const x = this.x; return [x[0], x[1], x[2]]; }
  vel() { let a = 0, b = 0, c = 0, M = 0; for (let i = 0; i < PART_COUNT; i++) { const m = 1 / this.im[i]; M += m; a += this.v[i * 3] * m; b += this.v[i * 3 + 1] * m; c += this.v[i * 3 + 2] * m; } return [a / M, b / M, c / M]; }
  launch(vx, vy, vz, wx = 0, wy = 0, wz = 0) { const x = this.x; for (let i = 0; i < PART_COUNT; i++) { const a = x[i * 3] - x[0], b = x[i * 3 + 1] - x[1], c = x[i * 3 + 2] - x[2]; this.v[i * 3] = vx + wy * c - wz * b; this.v[i * 3 + 1] = vy + wz * a - wx * c; this.v[i * 3 + 2] = vz + wx * b - wy * a; this.w[i * 3] = wx; this.w[i * 3 + 1] = wy; this.w[i * 3 + 2] = wz; } }
  pushPart(i, jx, jy, jz, X0, Y0, Z0) { const m = this.im[i], I = this.ii[i]; this.v[i * 3] += jx * m; this.v[i * 3 + 1] += jy * m; this.v[i * 3 + 2] += jz * m; if (X0 !== undefined) { const a = X0 - this.x[i * 3], b = Y0 - this.x[i * 3 + 1], c = Z0 - this.x[i * 3 + 2]; this.w[i * 3] += (b * jz - c * jy) * I; this.w[i * 3 + 1] += (c * jx - a * jz) * I; this.w[i * 3 + 2] += (a * jy - b * jx) * I; } this.wakeUp(); }
  wakeUp() { this.dorme = 0; this.quietTime = 0; }
  perto(x, y, z) { let b = 0, d = 1e9; for (let n = 0; n < SPHERE_COUNT; n++) { const e = hypot(this.c[n * 3] - x, this.c[n * 3 + 1] - y, this.c[n * 3 + 2] - z) - this.er[n]; if (e < d) { d = e; b = this.ep[n]; } } return [b, d]; }
  quer(P, f, k = 1) { const A = this.goalPoint; for (let j = 0; j < JOINT_COUNT; j++) { const i = j * 4, s = A[i] * P[i] + A[i + 1] * P[i + 1] + A[i + 2] * P[i + 2] + A[i + 3] * P[i + 3] < 0 ? -k : k, a = A[i] * (1 - k) + P[i] * s, b = A[i + 1] * (1 - k) + P[i + 1] * s, c = A[i + 2] * (1 - k) + P[i + 2] * s, d = A[i + 3] * (1 - k) + P[i + 3] * s, l = 1 / hypot(a, b, c, d); A[i] = a * l; A[i + 1] = b * l; A[i + 2] = c * l; A[i + 3] = d * l; this.k[j] += (f * FORCE[j] * this.jeito[j] - this.k[j]) * k; } }
  toRelative(o = new Float64Array(JOINT_COUNT * 4)) { const q = this.q; for (let j = 0; j < JOINT_COUNT; j++) { const a = PARENT[j] * 4, b = CHILD[j] * 4; o.set(quatVezes([-q[a], -q[a + 1], -q[a + 2], q[a + 3]], [q[b], q[b + 1], q[b + 2], q[b + 3]]), j * 4); } return o; }
  sphereList() { const c = this.c, q = this.q, x = this.x, o = this.eo; for (let n = 0; n < SPHERE_COUNT; n++) { const i = this.ep[n]; wheel(q, i * 4, o[n * 3], o[n * 3 + 1], o[n * 3 + 2]); c[n * 3] = x[i * 3] + X; c[n * 3 + 1] = x[i * 3 + 1] + Y; c[n * 3 + 2] = x[i * 3 + 2] + Z; } }

  cerca(amb, dt) {
    this.sphereList(); const c = this.c, v = this.v, w = this.w, x = this.x, er = this.er; let V = 0; for (let i = 0; i < PART_COUNT; i++) V = max(V, hypot(v[i * 3], v[i * 3 + 1], v[i * 3 + 2])); this.vale = V < 3 ? 1 : 0; const slack = V * dt * (1 + this.vale) + .05, N = amb.normal(x[0], x[2]); this.gn[0] = N[0]; this.gn[1] = N[1]; this.gn[2] = N[2]; this.agua = amb.agua ? amb.agua(x[0], x[2]) : -1e9;
    let R = 0; for (let n = 0; n < SPHERE_COUNT; n++) { const i = this.ep[n] * 3, X = c[n * 3] + v[i] * dt * .5, Z = c[n * 3 + 2] + v[i + 2] * dt * .5; if (this.touchState || c[n * 3 + 1] - er[n] - slack - .3 < this.gh[n] || this.gh[n] < -1e8 || n < 1) { this.gh[n] = amb.chao(X, Z, c[n * 3 + 1]); } else this.gh[n] = this.gh[0]; this.gx[n * 2] = X; this.gx[n * 2 + 1] = Z; R = max(R, hypot(c[n * 3] - x[0], c[n * 3 + 1] - x[1], c[n * 3 + 2] - x[2]) + er[n]); }
    this.R = R; const F = amb.faces(x[0], x[1], x[2], R + slack); this.nt = 0; this.ln.fill(0); for (let k = 0; k < F.n && this.nt < MT; k++) this.face(F.T[k], slack);
  }
  face(t, slack) {
    const c = this.c, er = this.er, nx = t[9], ny = t[10], nz = t[11], k = this.nt; let uses = 0; for (let n = 0; n < SPHERE_COUNT; n++) {
      const x = c[n * 3], y = c[n * 3 + 1], z = c[n * 3 + 2], r = er[n] + slack, d = (x - t[0]) * nx + (y - t[1]) * ny + (z - t[2]) * nz; if (abs(d) > r + .25) continue; let side = d < 0 ? -1 : 1; const m = this.ede[n];
      if (m >= 0) { const X0 = c[m * 3], Y0 = c[m * 3 + 1], Z0 = c[m * 3 + 2], d0 = (X0 - t[0]) * nx + (Y0 - t[1]) * ny + (Z0 - t[2]) * nz; if (d0 * d < 0) { const s = d0 / (d0 - d); if (inside(t, X0 + (x - X0) * s, Y0 + (y - Y0) * s, Z0 + (z - Z0) * s)) side = d0 < 0 ? -2 : 2; } }
      if (abs(side) === 1) { nearest(t, 0, x, y, z); if (X * X + Y * Y + Z * Z > r * r) continue; } const l = this.ln[n]; if (l >= POR) continue; this.lt[n * POR + l] = k; this.ll[n * POR + l] = side; this.ln[n] = l + 1; uses = 1;
    }
    if (uses) { for (let i = 0; i < 9; i++) this.T[k * 9 + i] = t[i]; this.TN[k * 3] = nx; this.TN[k * 3 + 1] = ny; this.TN[k * 3 + 2] = nz; this.nt++; }
  }

  needsSort() { return --this.vale < 0; }
  passo(amb, dt, n, seen) {
    if (this.dorme) return; if (!seen) this.cerca(amb, dt); this.baque = 0; this.hitPart = -1; this.touchState = 0; const h = dt / n; for (let i = 0; i < n; i++) this.sub(amb, h, (i + 1) / n, dt); this.t += dt; this.ar = this.touchState ? 0 : this.ar + dt; this.sphereList();
    let e = 0; for (let i = 0; i < PART_COUNT; i++) e = max(e, hypot(this.v[i * 3], this.v[i * 3 + 1], this.v[i * 3 + 2]) + .12 * hypot(this.w[i * 3], this.w[i * 3 + 1], this.w[i * 3 + 2])); this.shakeAll = e; this.quietTime = this.touchState && e < .32 ? this.quietTime + dt : 0;
  }
  sub(amb, h, f, dt) {
    const { x, q, v, w, px, pq, im, ii, an, k: K, goalPoint: target } = this, water = this.agua, ih = 1 / h;
    for (let i = 0; i < PART_COUNT; i++) {
      const a = i * 3, b = i * 4; let g = -9.81, fr = 1 - .035 * h; if (x[a + 1] < water) { const u = min(1, (water - x[a + 1]) / .12); g += 10.6 * u; fr = 1 - 2.6 * u * h; w[a] *= fr; w[a + 1] *= fr; w[a + 2] *= fr; } v[a] *= fr; v[a + 1] = (v[a + 1] + g * h) * fr; v[a + 2] *= fr;
      px[a] = x[a]; px[a + 1] = x[a + 1]; px[a + 2] = x[a + 2]; pq[b] = q[b]; pq[b + 1] = q[b + 1]; pq[b + 2] = q[b + 2]; pq[b + 3] = q[b + 3]; x[a] += v[a] * h; x[a + 1] += v[a + 1] * h; x[a + 2] += v[a + 2] * h; spin(q, b, w[a] * h, w[a + 1] * h, w[a + 2] * h);
    }
    for (let j = 0; j < JOINT_COUNT; j++) {
      const A = PARENT[j], B = CHILD[j], a = A * 4, b = B * 4, iA = ii[A], iB = ii[B], S = iA + iB, L = JOINT_LIMIT[j];
      if (K[j] > .01) {
        const i = j * 4, x0 = q[a], y0 = q[a + 1], z0 = q[a + 2], w0 = q[a + 3], x1 = target[i], y1 = target[i + 1], z1 = target[i + 2], w1 = target[i + 3], tx = w0 * x1 + x0 * w1 + y0 * z1 - z0 * y1, ty = w0 * y1 - x0 * z1 + y0 * w1 + z0 * x1, tz = w0 * z1 + x0 * y1 - y0 * x1 + z0 * w1, tw = w0 * w1 - x0 * x1 - y0 * y1 - z0 * z1, bx = -q[b], by = -q[b + 1], bz = -q[b + 2], bw = q[b + 3], ex = tw * bx + tx * bw + ty * bz - tz * by, ey = tw * by - tx * bz + ty * bw + tz * bx, ez = tw * bz + tx * by - ty * bx + tz * bw, ew = tw * bw - tx * bx - ty * by - tz * bz, s = (ew < 0 ? -2 : 2) / (S + 1 / (K[j] * h * h));
        spin(q, a, -ex * s * iA, -ey * s * iA, -ez * s * iA); spin(q, b, ex * s * iB, ey * s * iB, ez * s * iB);
      }
      if (L.c) {
        wheel(q, a, L.c[0], L.c[1], L.c[2]); const cx = X, cy = Y, cz = Z; wheel(q, b, L.b[0], L.b[1], L.b[2]); const bx = X, by = Y, bz = Z, d = cx * bx + cy * by + cz * bz, nx = cy * bz - cz * by, ny = cz * bx - cx * bz, nz = cx * by - cy * bx, sn = sqrt(nx * nx + ny * ny + nz * nz), e = atan2(sn, d) - L.swingLimit;
        if (e > 0 && sn > 1e-6) { const s = min(e, .03) / (sn * S); spin(q, a, nx * s * iA, ny * s * iA, nz * s * iA); spin(q, b, -nx * s * iB, -ny * s * iB, -nz * s * iB); }
        let mx = cx + bx, my = cy + by, mz = cz + bz; const ml = sqrt(mx * mx + my * my + mz * mz); if (ml > .2) {
          mx /= ml; my /= ml; mz /= ml; const T = this.tor[j]; wheel(q, a, T[0], T[1], T[2]); let g = X * mx + Y * my + Z * mz; const ux = X - mx * g, uy = Y - my * g, uz = Z - mz * g; if (L.b[2]) wheel(q, b, 0, 1, 0); else wheel(q, b, 1, 0, 0); g = X * mx + Y * my + Z * mz; const vx = X - mx * g, vy = Y - my * g, vz = Z - mz * g, an_ = atan2((uy * vz - uz * vy) * mx + (uz * vx - ux * vz) * my + (ux * vy - uy * vx) * mz, ux * vx + uy * vy + uz * vz), p = an_ > L.twistLimit ? an_ - L.twistLimit : an_ < -L.twistLimit ? an_ + L.twistLimit : 0;
          if (p) { const s = max(-.03, min(.03, p)) / S; spin(q, a, mx * s * iA, my * s * iA, mz * s * iA); spin(q, b, -mx * s * iB, -my * s * iB, -mz * s * iB); }
        }
      } else {
        wheel(q, a, 1, 0, 0); let ax = X, ay = Y, az = Z; wheel(q, b, 1, 0, 0); const s = 1 / S, ex = Y * az - Z * ay, ey = Z * ax - X * az, ez = X * ay - Y * ax; spin(q, b, ex * s * iB, ey * s * iB, ez * s * iB); spin(q, a, -ex * s * iA, -ey * s * iA, -ez * s * iA);
        wheel(q, a, 1, 0, 0); ax = X; ay = Y; az = Z; wheel(q, b, 0, 1, 0); const yx = X, yy = Y, yz = Z; wheel(q, a, 0, 1, 0); const d = X * yx + Y * yy + Z * yz; wheel(q, a, 0, 0, 1); const an_ = atan2(X * yx + Y * yy + Z * yz, d), e = an_ > L.ate ? an_ - L.ate > PI ? 0 : an_ - L.ate : an_ < L.de ? an_ - L.de : 0; if (e) { const p = max(-.03, min(.03, e)) * s; spin(q, a, ax * p * iA, ay * p * iA, az * p * iA); spin(q, b, -ax * p * iB, -ay * p * iB, -az * p * iB); }
      }
    }
    for (let j = 0; j < JOINT_COUNT; j++) {
      const A = PARENT[j], B = CHILD[j], a = A * 3, b = B * 3, n = j * 6; wheel(q, A * 4, an[n], an[n + 1], an[n + 2]); const ax = X, ay = Y, az = Z; wheel(q, B * 4, an[n + 3], an[n + 4], an[n + 5]); const bx = X, by = Y, bz = Z; let dx = x[b] + bx - x[a] - ax, dy = x[b + 1] + by - x[a + 1] - ay, dz = x[b + 2] + bz - x[a + 2] - az; const l = sqrt(dx * dx + dy * dy + dz * dz); if (l < 1e-9) continue; dx /= l; dy /= l; dz /= l;
      const cx = ay * dz - az * dy, cy = az * dx - ax * dz, cz = ax * dy - ay * dx, ex = by * dz - bz * dy, ey = bz * dx - bx * dz, ez = bx * dy - by * dx, iA = ii[A], iB = ii[B], p = l / (im[A] + im[B] + iA * (cx * cx + cy * cy + cz * cz) + iB * (ex * ex + ey * ey + ez * ez)), mA = p * im[A], mB = p * im[B];
      x[a] += dx * mA; x[a + 1] += dy * mA; x[a + 2] += dz * mA; x[b] -= dx * mB; x[b + 1] -= dy * mB; x[b + 2] -= dz * mB; spin(q, A * 4, cx * p * iA, cy * p * iA, cz * p * iA); spin(q, B * 4, -ex * p * iB, -ey * p * iB, -ez * p * iB);
    }
    nc = 0; const c = this.c, er = this.er, ep = this.ep, eo = this.eo, gh = this.gh, gn = this.gn, gx = this.gx, cars = amb.carros, balls = amb.ballList, poles = amb.postes, boxes = amb.caixas;
    for (let n = 0; n < SPHERE_COUNT; n++) { const i = ep[n]; wheel(q, i * 4, eo[n * 3], eo[n * 3 + 1], eo[n * 3 + 2]); c[n * 3] = x[i * 3] + X; c[n * 3 + 1] = x[i * 3 + 1] + Y; c[n * 3 + 2] = x[i * 3 + 2] + Z; }
    for (let p = 0; p < PAIRS.length; p += 2) {
      const s = PAIRS[p], t = PAIRS[p + 1], A = ep[s], B = ep[t], R = (er[s] + er[t]) * .92; let dx = c[t * 3] - c[s * 3], dy = c[t * 3 + 1] - c[s * 3 + 1], dz = c[t * 3 + 2] - c[s * 3 + 2]; const d2 = dx * dx + dy * dy + dz * dz; if (d2 >= R * R || d2 < 1e-8) continue; const d = sqrt(d2), a = min(R - d, PUSH_OUT * h * 2); dx /= d; dy /= d; dz /= d; const wA = im[A], wB = im[B], P = a / (wA + wB), I = ii[A] * P, J = ii[B] * P;
      wheel(q, A * 4, eo[s * 3], eo[s * 3 + 1], eo[s * 3 + 2]); const ax = X + dx * er[s], ay = Y + dy * er[s], az = Z + dz * er[s]; wheel(q, B * 4, eo[t * 3], eo[t * 3 + 1], eo[t * 3 + 2]); const bx = X - dx * er[t], by = Y - dy * er[t], bz = Z - dz * er[t], m = .5; x[A * 3] -= dx * P * wA; x[A * 3 + 1] -= dy * P * wA; x[A * 3 + 2] -= dz * P * wA; x[B * 3] += dx * P * wB; x[B * 3 + 1] += dy * P * wB; x[B * 3 + 2] += dz * P * wB; spin(q, A * 4, -(ay * dz - az * dy) * I * m, -(az * dx - ax * dz) * I * m, -(ax * dy - ay * dx) * I * m); spin(q, B * 4, (by * dz - bz * dy) * J * m, (bz * dx - bx * dz) * J * m, (bx * dy - by * dx) * J * m);
    }
    for (let n = 0; n < SPHERE_COUNT; n++) {
      const i = ep[n], m = n * 3, r = er[n]; wheel(q, i * 4, eo[m], eo[m + 1], eo[m + 2]); c[m] = x[i * 3] + X; c[m + 1] = x[i * 3 + 1] + Y; c[m + 2] = x[i * 3 + 2] + Z;
      { const d = (c[m + 1] - gh[n] + (gn[0] * (c[m] - gx[n * 2]) + gn[2] * (c[m + 2] - gx[n * 2 + 1])) / gn[1]) * gn[1] - r; if (d < 0) this.bate(n, i, gn[0], gn[1], gn[2], -d, 0, 0, 0, amb.floorFriction ?? .72, h); }
      for (let l = 0, F = this.ln[n]; l < F; l++) {
        const t = this.lt[n * POR + l], s = this.ll[n * POR + l], N = t * 3, g = s < 0 ? -1 : 1, T = this.T, U = this.TN, d = ((c[m] - T[t * 9]) * U[N] + (c[m + 1] - T[t * 9 + 1]) * U[N + 1] + (c[m + 2] - T[t * 9 + 2]) * U[N + 2]) * g; if (d > r) continue;
        if (g * s === 2) { this.bate(n, i, U[N] * g, U[N + 1] * g, U[N + 2] * g, r - d, 0, 0, 0, .3, h); continue; }
        const em = nearest(T, t * 9, c[m], c[m + 1], c[m + 2]), D2 = X * X + Y * Y + Z * Z; if (em) { if (d > -.25) this.bate(n, i, U[N] * g, U[N + 1] * g, U[N + 2] * g, r - d, 0, 0, 0, .62, h); } else if (D2 < r * r && D2 > 1e-10) { const D = sqrt(D2); this.bate(n, i, X / D, Y / D, Z / D, r - D, 0, 0, 0, .62, h); }
      }
      if (poles) for (const p of poles) { const a = c[m] - p[0], b = c[m + 2] - p[1], D = a * a + b * b, R = p[2] + r; if (D < R * R && D > 1e-9 && c[m + 1] > p[3] - r && c[m + 1] < p[4]) { const d = sqrt(D); this.bate(n, i, a / d, 0, b / d, R - d, 0, 0, 0, .5, h); } }
      if (boxes) for (const p of boxes) {
        const a = c[m] - p[0], b = c[m + 2] - p[1], y = c[m + 1], u = a * p[2] + b * p[3], o = -a * p[3] + b * p[2]; if (y > p[7] + r || y < p[6] - r) continue; const pu = p[4] - abs(u), pv = p[5] - abs(o); if (pu < -r || pv < -r) continue; const topGap = p[7] - y; let nu = 0, ny = 0, nv = 0, d;
        if (pu > 0 && pv > 0 && topGap > 0) { if (topGap < pu && topGap < pv && topGap < .30) { ny = 1; d = topGap + r; } else if (pu < pv) { nu = u < 0 ? -1 : 1; d = pu + r; } else { nv = o < 0 ? -1 : 1; d = pv + r; } } else { const eu = pu < 0 ? (u < 0 ? pu : -pu) : 0, ev = pv < 0 ? (o < 0 ? pv : -pv) : 0, ey = topGap < 0 ? -topGap : 0, D = sqrt(eu * eu + ev * ev + ey * ey); if (D >= r || D < 1e-9) continue; nu = eu / D; nv = ev / D; ny = ey / D; d = r - D; }
        this.bate(n, i, nu * p[2] - nv * p[3], ny, nu * p[3] + nv * p[2], d, 0, 0, 0, .62, h);
      }
      if (balls) for (const p of balls) { const t = dt * (f - 1), a = c[m] - p[0] - p[4] * t, b = c[m + 1] - p[1] - p[5] * t, e = c[m + 2] - p[2] - p[6] * t, R = p[3] + r, D = a * a + b * b + e * e; if (D < R * R && D > 1e-9) { const d = sqrt(D); this.bate(n, i, a / d, b / d, e / d, (R - d) * p[7], p[4], p[5], p[6], .3, h); } }
      if (cars) for (const p of cars) if (p.touchState(c[m], c[m + 1], c[m + 2], r, dt * (f - 1))) this.bate(n, i, p.nx, p.ny, p.nz, p.f, p.vx, p.vy, p.vz, .32, h);
    }
    for (let i = 0; i < PART_COUNT; i++) {
      const a = i * 3, b = i * 4; v[a] = (x[a] - px[a]) * ih; v[a + 1] = (x[a + 1] - px[a + 1]) * ih; v[a + 2] = (x[a + 2] - px[a + 2]) * ih; const x0 = -pq[b], y0 = -pq[b + 1], z0 = -pq[b + 2], w0 = pq[b + 3], x1 = q[b], y1 = q[b + 1], z1 = q[b + 2], w1 = q[b + 3], s = w1 * w0 - x1 * x0 - y1 * y0 - z1 * z0 < 0 ? -2 * ih : 2 * ih; w[a] = (w1 * x0 + x1 * w0 + y1 * z0 - z1 * y0) * s; w[a + 1] = (w1 * y0 - x1 * z0 + y1 * w0 + z1 * x0) * s; w[a + 2] = (w1 * z0 + x1 * y0 - y1 * x0 + z1 * w0) * s;
    }
    for (let j = 0; j < JOINT_COUNT; j++) { const A = PARENT[j], B = CHILD[j], a = A * 3, b = B * 3, S = ii[A] + ii[B], p = min(.5, BRAKE[j] * this.fr[j] * h * S) / S, dx = (w[b] - w[a]) * p, dy = (w[b + 1] - w[a + 1]) * p, dz = (w[b + 2] - w[a + 2]) * p; w[a] += dx * ii[A]; w[a + 1] += dy * ii[A]; w[a + 2] += dz * ii[A]; w[b] -= dx * ii[B]; w[b + 1] -= dy * ii[B]; w[b + 2] -= dz * ii[B]; }
    for (let n = 0; n < nc; n++) {
      const i = cb[n], a = i * 3, k = n * 3, rx = cr[k], ry = cr[k + 1], rz = cr[k + 2], nx = cn[k], ny = cn[k + 1], nz = cn[k + 2], I = ii[i], M = im[i]; let ux = v[a] + w[a + 1] * rz - w[a + 2] * ry - cs[k], uy = v[a + 1] + w[a + 2] * rx - w[a] * rz - cs[k + 1], uz = v[a + 2] + w[a] * ry - w[a + 1] * rx - cs[k + 2]; const un_ = ux * nx + uy * ny + uz * nz, target_ = cv[n] < -.8 ? -cv[n] * cq[n] : 0, dn = target_ - un_; let jx = 0, jy = 0, jz = 0;
      { const tx = ux - nx * un_, ty = uy - ny * un_, tz = uz - nz * un_, vt = sqrt(tx * tx + ty * ty + tz * tz); if (vt > 1e-6) { const cx = ry * tz - rz * ty, cy = rz * tx - rx * tz, cz = rx * ty - ry * tx, wt = M + I * (cx * cx + cy * cy + cz * cz) / (vt * vt), p = min(cm_[n] * cl[n] * ih, vt / wt) / vt; jx -= tx * p; jy -= ty * p; jz -= tz * p; } }
      { const cx = ry * nz - rz * ny, cy = rz * nx - rx * nz, cz = rx * ny - ry * nx, p = dn / (M + I * (cx * cx + cy * cy + cz * cz)); jx += nx * p; jy += ny * p; jz += nz * p; }
      v[a] += jx * M; v[a + 1] += jy * M; v[a + 2] += jz * M; w[a] += (ry * jz - rz * jy) * I; w[a + 1] += (rz * jx - rx * jz) * I; w[a + 2] += (rx * jy - ry * jx) * I; if (-cv[n] > this.baque) { this.baque = -cv[n]; this.hitPart = ce[n]; }
    }
    if (nc) this.touchState = 1;
    for (let i = 0; i < PART_COUNT; i++) { const a = i * 3; let l = v[a] * v[a] + v[a + 1] * v[a + 1] + v[a + 2] * v[a + 2]; if (l > VMAX * VMAX) { l = VMAX / sqrt(l); v[a] *= l; v[a + 1] *= l; v[a + 2] *= l; } l = w[a] * w[a] + w[a + 1] * w[a + 1] + w[a + 2] * w[a + 2]; if (l > WMAX * WMAX) { l = WMAX / sqrt(l); w[a] *= l; w[a + 1] *= l; w[a + 2] *= l; } }
  }
  bate(n, i, nx, ny, nz, d, sx, sy, sz, friction, h) {
    if (nc >= MC) return; const { x, q, v, w, im, ii, er, eo } = this, a = i * 3; wheel(q, i * 4, eo[n * 3], eo[n * 3 + 1], eo[n * 3 + 2]); const r = er[n], rx = X - nx * r, ry = Y - ny * r, rz = Z - nz * r, vn = (v[a] + w[a + 1] * rz - w[a + 2] * ry - sx) * nx + (v[a + 1] + w[a + 2] * rx - w[a] * rz - sy) * ny + (v[a + 2] + w[a] * ry - w[a + 1] * rx - sz) * nz, D = min(d, (PUSH_OUT + max(0, -vn)) * h), cx = ry * nz - rz * ny, cy = rz * nx - rx * nz, cz = rx * ny - ry * nx, I = ii[i], M = im[i], p = D / (M + I * (cx * cx + cy * cy + cz * cz)), k = nc * 3;
    x[a] += nx * p * M; x[a + 1] += ny * p * M; x[a + 2] += nz * p * M; spin(q, i * 4, cx * p * I, cy * p * I, cz * p * I); { const c = this.c, m = n * 3; c[m] += nx * D; c[m + 1] += ny * D; c[m + 2] += nz * D; } cb[nc] = i; ce[nc] = n; cr[k] = rx; cr[k + 1] = ry; cr[k + 2] = rz; cn[k] = nx; cn[k + 1] = ny; cn[k + 2] = nz; cs[k] = sx; cs[k + 1] = sy; cs[k + 2] = sz; cl[nc] = p; cv[nc] = vn; cm_[nc] = friction; cq[nc] = sx || sz ? .02 : .16; nc++;
  }
}
function nearest(t, o, x, y, z) {
  const ax = t[o], ay = t[o + 1], az = t[o + 2], ux = t[o + 3] - ax, uy = t[o + 4] - ay, uz = t[o + 5] - az, vx = t[o + 6] - ax, vy = t[o + 7] - ay, vz = t[o + 8] - az; let px = x - ax, py = y - ay, pz = z - az; const d1 = ux * px + uy * py + uz * pz, d2 = vx * px + vy * py + vz * pz; if (d1 <= 0 && d2 <= 0) { X = px; Y = py; Z = pz; return false; }
  const uu = ux * ux + uy * uy + uz * uz, uv = ux * vx + uy * vy + uz * vz, vv = vx * vx + vy * vy + vz * vz, d3 = d1 - uu, d4 = d2 - uv; if (d3 >= 0 && d4 <= d3) { X = px - ux; Y = py - uy; Z = pz - uz; return false; } const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const s = d1 / (d1 - d3); X = px - ux * s; Y = py - uy * s; Z = pz - uz * s; return false; }
  const d5 = d1 - uv, d6 = d2 - vv; if (d6 >= 0 && d5 <= d6) { X = px - vx; Y = py - vy; Z = pz - vz; return false; } const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const s = d2 / (d2 - d6); X = px - vx * s; Y = py - vy * s; Z = pz - vz * s; return false; } const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const s = (d4 - d3) / (d4 - d3 + d5 - d6); X = px - ux - (vx - ux) * s; Y = py - uy - (vy - uy) * s; Z = pz - uz - (vz - uz) * s; return false; }
  const D = 1 / (va + vb + vc), s = vb * D, g = vc * D; X = px - ux * s - vx * g; Y = py - uy * s - vy * g; Z = pz - uz * s - vz * g; return true;
}
function inside(t, x, y, z) {
  let m = 0; for (let i = 0; i < 3; i++) { const a = i * 3, b = (i + 1) % 3 * 3, ex = t[b] - t[a], ey = t[b + 1] - t[a + 1], ez = t[b + 2] - t[a + 2], px = x - t[a], py = y - t[a + 1], pz = z - t[a + 2], s = (ey * pz - ez * py) * t[9] + (ez * px - ex * pz) * t[10] + (ex * py - ey * px) * t[11]; if (s < 0) m |= 1; else if (s > 0) m |= 2; } return m !== 3;
}
