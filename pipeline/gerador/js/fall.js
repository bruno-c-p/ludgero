import { THREE, clamp, wrapA } from './core.js'; import { ground, normalAt, near, surf, waterY } from './world.js'; import { BONES, parents } from './chars.js'; import { faces, isClear, floorAt } from './bodies.js'; import { G } from './veh.js'; import { sfx } from './audio.js'; import { fx } from './fx.js';
import { Ragdoll, POSE, skeleton, quatBase, quatVezes, PART_COUNT, SPHERE_COUNT, PELVIS, BELLY, CHEST, HEAD, UPPER_ARM_L, FOREARM_L, UPPER_ARM_R, FOREARM_R, THIGH_L, SHIN_L, FOOT_L, THIGH_R, SHIN_R, FOOT_R } from './ragdoll.js';
const { sin, cos, abs, min, max, hypot, exp } = Math, turn = ([x, y, z, w]) => [-x, -y, -z, w], wheel = (q, x, y, z) => { const [a, b, c, w] = q, u = 2 * (b * z - c * y), v = 2 * (c * x - a * z), t = 2 * (a * y - b * x); return [x + w * u + b * t - c * v, y + w * v + c * u - a * t, z + w * t + a * v - b * u]; };
const take4 = (a, i) => [a[i * 4], a[i * 4 + 1], a[i * 4 + 2], a[i * 4 + 3]], halfway = (a, b, t) => { const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -t : t, s = 1 - t, q = [a[0] * s + b[0] * d, a[1] * s + b[1] * d, a[2] * s + b[2] * d, a[3] * s + b[3] * d], l = hypot(...q); return q.map(v => v / l); };
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); }, UM = [0, 0, 0, 1];

let BONE, OWNER, NECK, COLLARBONE, SIDE;
function mapBones() {
  const B = BONES, bar = B.chest - 1; BONE = []; for (const [p, o] of [[PELVIS, 0], [BELLY, bar], [CHEST, B.chest], [HEAD, B.head], [UPPER_ARM_L, B.armL], [FOREARM_L, B.foreL], [UPPER_ARM_R, B.armR], [FOREARM_R, B.foreR], [THIGH_L, B.legL], [SHIN_L, B.shinL], [FOOT_L, B.footL], [THIGH_R, B.legR], [SHIN_R, B.shinR], [FOOT_R, B.footR]]) BONE[p] = o;
  OWNER = new Int8Array(parents().length).fill(-1); BONE.forEach((o, p) => OWNER[o] = p); NECK = B.neck; COLLARBONE = [B.clavL, B.clavR]; SIDE = [[UPPER_ARM_L, FOREARM_L, B.handL, 1], [UPPER_ARM_R, FOREARM_R, B.handR, 1], [THIGH_L, SHIN_L, B.footL, 0], [THIGH_R, SHIN_R, B.footR, 0]];
}
function chain(A, q, r, P) { const parent = parents(), W = []; for (let i = 0; i < parent.length; i++) { const p = parent[i], l = take4(q, i); if (p < 0) { W.push(l); if (P) P.push([r[0], r[1], r[2]]); continue; } W.push(quatVezes(W[p], l)); if (P) { const t = wheel(W[p], A.T[i * 3], A.T[i * 3 + 1], A.T[i * 3 + 2]); P.push([P[p][0] + t[0], P[p][1] + t[1], P[p][2] + t[2]]); } } return W; }
function base(A) {
  if (A.queda) return A.queda; if (!BONE) mapBones(); const parent = parents(), L = new Float32Array(parent.length * 4), B = BONES; for (let i = 0; i < parent.length; i++) L.set(parent[i] < 0 ? take4(A.F, i) : quatVezes(turn(take4(A.F, parent[i])), take4(A.F, i)), i * 4); const P = []; chain(A, L, [0, A.hq, 0], P); const J = new Float64Array(PART_COUNT * 3); BONE.forEach((o, p) => J.set(P[o], p * 3)); for (let k = 0; k < 3; k++) J[HEAD * 3 + k] = P[B.neck][k] * .45 + P[B.head][k] * .55;
  return A.queda = { L, e: skeleton(J, hypot(...[0, 1, 2].map(k => P[B.handL][k] - P[B.foreL][k])) + .075, A.s === 'm') };
}

const CEL = .1, PROFILE = {}, V = new THREE.Vector3(), M4 = new THREE.Matrix4();
function profile(v) {
  const meshes = []; let pior = 0; v.m.g.updateWorldMatrix(true, true); M4.copy(v.m.g.matrixWorld).invert(); v.m.g.traverse(o => { if (o.isLOD && o.levels.length) { const u = o.levels[o.levels.length - 1].object; for (const l of o.levels) l.object.fora = l.object !== u; } }); const advance = (o, f) => { if (f ||= o.fora) return; const n = o.isMesh && o.geometry?.attributes.position?.count; if (n) { meshes.push(o); pior += n; } o.children.forEach(c => advance(c, f)); }; advance(v.m.g, 0);
  const old = PROFILE[v.kind]; if (old && old.n === pior) return old; const nx = Math.ceil(v.hx / CEL) + 2, nz = Math.ceil(v.hz / CEL) + 2, X = nx * 2 + 1, Z = nz * 2 + 1, a = new Float32Array(X * Z).fill(-1);
  for (const o of meshes) {
    const p = o.geometry.attributes.position, ix = o.geometry.index, m = new THREE.Matrix4().multiplyMatrices(M4, o.matrixWorld), N = ix ? ix.count : p.count, P = new Float32Array(p.count * 3), I = ix?.array; for (let i = 0; i < p.count; i++) { V.fromBufferAttribute(p, i).applyMatrix4(m); P[i * 3] = V.x / CEL + nx; P[i * 3 + 1] = V.y; P[i * 3 + 2] = V.z / CEL + nz; } for (let i = 0; i + 2 < N; i += 3) {
      const A = (I ? I[i] : i) * 3, B = (I ? I[i + 1] : i + 1) * 3, C = (I ? I[i + 2] : i + 2) * 3, ax = P[A], az = P[A + 2], ux = P[B] - ax, uz = P[B + 2] - az, vx = P[C] - ax, vz = P[C + 2] - az, D = ux * vz - uz * vx; if (!(abs(D) > .02) || P[A + 1] > 4.5) continue; const x1 = min(X - 1, Math.floor(ax + max(0, ux, vx))), z1 = min(Z - 1, Math.floor(az + max(0, uz, vz)));
      for (let z = max(0, Math.ceil(az + min(0, uz, vz))); z <= z1; z++) for (let x = max(0, Math.ceil(ax + min(0, ux, vx))); x <= x1; x++) { const s = ((x - ax) * vz - (z - az) * vx) / D, t = ((z - az) * ux - (x - ax) * uz) / D; if (s < -.01 || t < -.01 || s + t > 1.01) continue; const h = P[A + 1] + (P[B + 1] - P[A + 1]) * s + (P[C + 1] - P[A + 1]) * t, j = z * X + x; if (h > a[j]) a[j] = h; }
    }
  }
  for (let t = 0; t < 4; t++) { const b = a.slice(); for (let z = 1; z < Z - 1; z++) for (let x = 1; x < X - 1; x++) { const j = z * X + x; if (b[j] >= 0) continue; const l = [b[j - 1], b[j + 1], b[j - X], b[j + X]].filter(h => h >= 0); if ((b[j - 1] >= 0 && b[j + 1] >= 0) || (b[j - X] >= 0 && b[j + X] >= 0) || l.length > 2) a[j] = l.reduce((s, h) => s + h, 0) / l.length; } }
  { const b = a.slice(); for (let z = 1; z < Z - 1; z++) for (let x = 1; x < X - 1; x++) { const j = z * X + x; if (b[j] < 0) continue; let s = b[j] * 2, n = 2; for (const k of [j - 1, j + 1, j - X, j + X]) if (b[k] >= 0 && abs(b[k] - b[j]) < .16) { s += b[k]; n++; } a[j] = s / n; } } for (let x = 0; x < X; x++) for (const s of [1, -1]) { let z = s > 0 ? 0 : Z - 1; while (z >= 0 && z < Z && a[z * X + x] < 0) z += s; for (let k = 0; k < 4 && z >= 0 && z < Z; k++, z += s) { const j = z * X + x, m = .44 + k * .14; if (a[j] > m && v.m.h < 2.2) a[j] = m; } }
  let topSide = 0; for (const h of a) if (h > topSide) topSide = h; return PROFILE[v.kind] = { a, nx, nz, X, Z, topo: topSide, n: pior };
}
class Bodywork {
  constructor(v) { this.v = v; this.nx = this.ny = this.nz = this.f = this.vx = this.vy = this.vz = 0; this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.m = new THREE.Matrix4(); }
  poe() { const v = this.v; this.p = v.fallPitch && G.time - v.fallTime < 4 ? v.fallPitch : (v.fallTime = G.time, v.fallPitch = profile(v)); this.m.makeRotationFromEuler(this.e.set(-v.pitch, v.yaw, v.roll)); this.baixo = v.moto || v.kind === 'bici' ? -1 : .27; this.R = hypot(v.hx, v.hz) + .3; return this; }
  alt(x, z) { const p = this.p, u = clamp(x / CEL + p.nx, 0, p.X - 1.001), w = clamp(z / CEL + p.nz, 0, p.Z - 1.001), i = u | 0, j = w | 0, a = u - i, b = w - j, k = j * p.X + i, h = p.a; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + p.X] * (1 - a) + h[k + p.X + 1] * a) * b; }
  ve(b) { const v = this.v, e = this.m.elements, X = b.x[0] - v.x, Y = b.x[1] - v.y, Z = b.x[2] - v.z, a = e[0] * X + e[1] * Y + e[2] * Z, y = e[4] * X + e[5] * Y + e[6] * Z, c = e[8] * X + e[9] * Y + e[10] * Z; this.cima = abs(a) < v.hx && abs(c) < v.hz && y > max(.6, this.alt(a, c) - .3); return this; }
  touchState(x, y, z, r, t) {
    const v = this.v, e = this.m.elements, X = x - v.x - v.vx * t, Y = y - v.y, Z = z - v.z - v.vz * t; if (X * X + Z * Z > this.R * this.R || Y > this.p.topo + r + .4) return false; const a = e[0] * X + e[1] * Y + e[2] * Z, b = e[4] * X + e[5] * Y + e[6] * Z, c = e[8] * X + e[9] * Y + e[10] * Z; if (b < this.baixo || abs(a) > v.hx + r + .1 || abs(c) > v.hz + r + .1) return false;
    const h = this.alt(a, c); let u, o, w, d; const hx = (this.alt(a + .08, c) - this.alt(a - .08, c)) / .16, hz = (this.alt(a, c + .08) - this.alt(a, c - .08)) / .16, backdrop = h - b;
    if (h < 0 && hx * hx + hz * hz < .01) return false; const l = 1 / Math.sqrt(1 + hx * hx + hz * hz);
    const px = v.hx - abs(a), pz = v.hz - abs(c); if (this.cima && backdrop > .1 && min(px, pz) > .14) { u = w = 0; o = 1; d = -backdrop; } else if (backdrop > .16 && (l > .35 || this.cima)) { if (backdrop < min(px, pz)) { u = -hx * l; o = l; w = -hz * l; d = -backdrop * l; } else if (px < pz) { u = a < 0 ? -1 : 1; o = w = 0; d = -px; } else { w = c < 0 ? -1 : 1; o = u = 0; d = -pz; } } else { u = -hx * l; o = l; w = -hz * l; d = -backdrop * l; if (d < -.35) d = -.35; }
    if (d >= r) return false; this.f = r - d; this.nx = e[0] * u + e[4] * o + e[8] * w; this.ny = e[1] * u + e[5] * o + e[9] * w; this.nz = e[2] * u + e[6] * o + e[10] * w; this.vx = v.vx + v.yr * Z; this.vz = v.vz - v.yr * X; this.vy = v.air > 0 ? v.vy : 0; return true;
  }
  embaixo(b) { if (this.baixo < 0) return 0; const v = this.v, e = this.m.elements; for (const i of [PELVIS, CHEST]) { const X = b.x[i * 3] - v.x, Y = b.x[i * 3 + 1] - v.y, Z = b.x[i * 3 + 2] - v.z; if (abs(e[0] * X + e[1] * Y + e[2] * Z) < v.hx && abs(e[8] * X + e[9] * Y + e[10] * Z) < v.hz - .1 && e[4] * X + e[5] * Y + e[6] * Z < .34) return 1; } return 0; }
  slideOff(q, dt) {
    if (this.baixo < 0) return; const v = this.v, b = q.b, e = this.m.elements, X = b.x[0] - v.x, Y = b.x[1] - v.y, Z = b.x[2] - v.z, a = e[0] * X + e[1] * Y + e[2] * Z, c = e[8] * X + e[9] * Y + e[10] * Z; if (v.speed < 3 || abs(a) > v.hx + .1 || abs(c) > v.hz + .35 || Y > this.p.topo + .5) { if (q.em === v && (q.stuckTo -= dt * 2) <= 0) q.em = null; return; }
    if (q.em !== v) { q.em = v; q.stuckTo = 0; q.lado = a > 0 ? 1 : -1; } q.stuckTo += dt; if (q.stuckTo < .8 || q.stuckTo > 5) return; const s = q.lado * 9 * dt * min(1, (q.stuckTo - .8) * 2); for (let i = 0; i < PART_COUNT; i++) { b.v[i * 3] += e[0] * s; b.v[i * 3 + 2] += e[2] * s; }
  }
  roda(b) { const v = this.v, e = this.m.elements, S = v.S; if (this.baixo < 0) return -1; for (let n = 0; n < SPHERE_COUNT; n++) { const X = b.c[n * 3] - v.x, Y = b.c[n * 3 + 1] - v.y, Z = b.c[n * 3 + 2] - v.z; if (X * X + Z * Z > this.R * this.R || b.er[n] < .05) continue; const a = e[0] * X + e[1] * Y + e[2] * Z, y = e[4] * X + e[5] * Y + e[6] * Z, c = e[8] * X + e[9] * Y + e[10] * Z, zf = S.zf ?? 1.2; if (y < .3 && abs(abs(a) - v.hx + .12) < .16 && (abs(c - zf) < .24 || abs(c - zf + (S.wb || 2.4)) < .24)) return n; } return -1; }
}

const FACES = { T: [], n: 0 }, amb = { postes: [], caixas: [], carros: [], ballList: [], floorFriction: .74, chao: (x, z, y) => ground(x, z, y - .9, true), normal: (x, z) => normalAt(x, z, .8), agua: (x, z) => surf(x, z) === 6 ? waterY(x, z) - .05 : -1e9 };
amb.faces = (x, y, z, r) => { const F = faces(x, y, z, r); FACES.n = 0; for (let i = 0; i < F.n; i++) FACES.T[FACES.n++] = F.T[i]; for (const t of WALL) FACES.T[FACES.n++] = t; for (const t of F.trunkList) amb.postes.push([t[0], t[2], .2 * t[4], -1e9, t[1] + 6]); return FACES; };
const WALL = []; let alreadySeen = new Set();
function fence(b) {
  const x = b.x[0], y = b.x[1], z = b.x[2], R = 1.6, P = amb.postes = [], C = amb.caixas = []; WALL.length = 0; alreadySeen.clear(); for (const i of [-R, R]) for (const j of [-R, R]) for (const s of near(x + i, z + j)) {
    if (s.off || alreadySeen.has(s) || y + R < s.base || y - R > s.top) continue; const dx = x - s.x, dz = z - s.z; if (dx * dx + dz * dz > (s.R + R) ** 2) continue; alreadySeen.add(s); if (s.r) P.push([s.x, s.z, s.r, s.base, s.top]); else if (!s.poly) C.push([s.x, s.z, s.c, s.s, s.hx, s.hz, s.base, s.top]);
    else if (y < s.top - .5) for (let k = 0, q = s.poly.length - 1; k < s.poly.length; q = k++) { const [ax, az] = s.poly[q], [bx, bz] = s.poly[k], ex = bx - ax, ez = bz - az, l = ex * ex + ez * ez; if (l < 1e-6) continue; const t = clamp(((x - ax) * ex + (z - az) * ez) / l); if (hypot(ax + ex * t - x, az + ez * t - z) > R) continue; const L = Math.sqrt(l), nx = ez / L, nz = -ex / L, y0 = s.base, y1 = s.top - .3; WALL.push([ax, y0, az, bx, y0, bz, bx, y1, bz, nx, 0, nz], [ax, y0, az, bx, y1, bz, ax, y1, az, nx, 0, nz]); }
  }
}
function legs(q) {
  const b = q.b, L = amb.ballList = [], x = b.x[0], z = b.x[2], de = (o, y, vx, vz) => { const v = hypot(vx, vz), k = v > 2.5 ? 2.5 / v : 1; L.push([o.x, y + .22, o.z, .13, vx * k, 0, vz * k, .5], [o.x, y + .60, o.z, .15, vx * k, 0, vz * k, .5]); }; const P = G.P; if (P !== q.o && !P.car && !P.carona && !P.ragdoll && abs(P.x - x) < 1.8 && abs(P.z - z) < 1.8 && abs(P.y - b.x[1]) < 1.6) de(P, P.y, P.vx, P.vz);
  for (const p of G.peds) if (p !== q.o && !p.ragdoll && !p.down && !p.car && abs(p.x - x) < 1.6 && abs(p.z - z) < 1.6 && abs(p.y - b.x[1]) < 1.6) de(p, p.y, 0, 0);
  for (const p of falls.L) if (p !== q && !p.b.solto && abs(p.b.x[0] - x) < 2 && abs(p.b.x[2] - z) < 2) for (const n of [0, 1, 2, 4, 5, 6, 15, 19]) { const i = p.b.ep[n] * 3; L.push([p.b.c[n * 3], p.b.c[n * 3 + 1], p.b.c[n * 3 + 2], p.b.er[n], p.b.v[i], p.b.v[i + 1], p.b.v[i + 2], .5]); }
}

const STEP = [1 / 420, 1 / 540, 1 / 600], FITS = [3, 6, 10];
class Fall {
  constructor(o, op) {
    this.o = o; const h = this.h = o.h, A = h.A, B = base(A), g = h.g, s = this.s = g.scale.x || 1, b = this.b = new Ragdoll(B.e, s, op.semente ?? Math.random()), W = chain(A, h.qf, h.rf, this.P = []), gq = g.quaternion.toArray(); this.L = B.L; this.t = 0; this.stillTime = 0; this.yaw = g.rotation.y; this.painTime = 0; this.som = 0; this.isDead = 0;
    const D = BONE.map(i => quatVezes(W[i], turn(take4(A.F, i)))), X = (q, x, y, z) => wheel(q, x, y, z), dir = (i, j) => { const a = this.P[i], c = this.P[j], l = hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]); return [(c[0] - a[0]) / l, (c[1] - a[1]) / l, (c[2] - a[2]) / l]; }; for (const [u, f, end, br] of SIDE) {
      const a = dir(BONE[u], BONE[f]), c = dir(BONE[f], end), k = br ? 1 : -1; let n = [(c[1] * a[2] - c[2] * a[1]) * k, (c[2] * a[0] - c[0] * a[2]) * k, (c[0] * a[1] - c[1] * a[0]) * k], e = X(D[u], 1, 0, 0); const sn = hypot(...n), w = sn > 1e-4 && n[0] * e[0] + n[1] * e[1] + n[2] * e[2] > 0 ? smooth((sn - .08) / .3) / sn : 0; n = n.map((v, i) => v * w + e[i] * (1 - w * sn));
      for (const [p, d] of [[u, a], [f, c]]) { const m = n[0] * d[0] + n[1] * d[1] + n[2] * d[2], x = n.map((v, i) => v - d[i] * m), l = hypot(...x), q = []; quatBase(q, 0, x[0] / l, x[1] / l, x[2] / l, -d[0], -d[1], -d[2]); D[p] = q; }
    }
    this.C = BONE.map((i, p) => quatVezes(turn(D[p]), quatVezes(W[i], turn(take4(A.F, i))))); this.q0 = h.qf.slice(); this.mao = [BONES.handL, BONES.handR]; const G0 = g.position; D.forEach((d, p) => b.q.set(quatVezes(gq, d), p * 4));
    { const p = wheel(gq, ...this.P[0].map(v => v * s)), d = wheel(take4(b.q, 0), ...B.e.raiz); for (let k = 0; k < 3; k++) b.x[k] = p[k] + G0.getComponent(k) - d[k] * s; } for (let j = 0; j < 13; j++) { const a = [0, 1, 2, 2, 4, 2, 6, 0, 8, 9, 0, 11, 12][j], f = j + 1, u = wheel(take4(b.q, a), b.an[j * 6], b.an[j * 6 + 1], b.an[j * 6 + 2]), w = wheel(take4(b.q, f), b.an[j * 6 + 3], b.an[j * 6 + 4], b.an[j * 6 + 5]); for (let k = 0; k < 3; k++) b.x[f * 3 + k] = b.x[a * 3 + k] + u[k] - w[k]; } b.sphereList();
    this.released = op.solta ? { v: op.solta, t: op.solta.moto ? .9 : .45 } : null; const W0 = h.peso, vx = op.vx ?? W0.vx, vy = op.vy ?? 0, vz = op.vz ?? W0.vz; b.launch(vx, vy, vz, op.wx, op.wy, op.wz); if (op.jx !== undefined) { const p = op.ponto ? b.perto(...op.ponto)[0] : op.parte ?? CHEST; b.pushPart(p, op.jx, op.jy || 0, op.jz, ...(op.ponto || [b.x[p * 3], b.x[p * 3 + 1] + .1, b.x[p * 3 + 2]])); }
    b.toRelative(b.goalPoint); b.fr.fill(1); this.ini = b.goalPoint.slice(); this.solto = op.solto ? 1 : 0; this.pe = op.pe ?? 1;
  }
  musculo(dt) {
    const b = this.b, t = this.t, k = 1 - exp(-dt * 9), live = !this.isDead, v = b.vel(), sp = hypot(...v); if (t < .28 && this.pe) { const f = (1 - t / .28) * (live ? 1 : .55); b.quer(this.ini, 70 * f * f + 4, 1); b.fr.fill(1); return; }
    if (!live) { b.quer(POSE.ragdoll, 1.6, k); b.fr.fill(.75); return; } if (this.dazedTime > 0) this.dazedTime -= dt; const f = this.dazedTime > 0 ? .3 : 1; if (b.ar > .10) { b.quer(POSE.voa, 38 * f, k); b.fr.fill(1.1); } else if (sp > 1.7) { b.quer(POSE.curlUp, 26 * f, k); b.fr.fill(1.15); } else { b.quer(POSE.ragdoll, 4, k * .5); b.fr.fill(1.1); }
  }
  passo(dt) {
    const b = this.b, o = this.o; this.t += dt; if (this.released && (this.released.t -= dt) <= 0) this.released = null; if (b.dorme) { this.stillTime += dt; if (!this.mexe()) return; b.wakeUp(); }
    if (b.needsSort()) { fence(b); b.cerca(amb, dt); this.postes = amb.postes; this.caixas = amb.caixas; } else { amb.postes = this.postes; amb.caixas = this.caixas; } amb.carros = this.lat.filter(c => c.v !== this.released?.v && c.ve(b)); legs(this); this.musculo(dt); const v0 = b.vel(), q = falls.q; this.desce = v0[1]; b.passo(amb, dt, clamp(Math.round(dt / STEP[q]), 3, 26), 1);
    const F = b.baque; this.som -= dt; if (F > 1.6 && b.hitPart >= 0) { const n = b.hitPart * 3; if (this.som <= 0) { this.som = F > 5 ? .16 : .11; const weight = [1, 1, 1, 1, .9, .9, 1.1, .5, .4, .4, .35, .5, .4, .4, .35, .7, .6, .35, .3, .7, .6, .35, .3][b.hitPart]; if (o.D === undefined || o.D < 60) sfx.baque(b.c[n], b.c[n + 1], b.c[n + 2], clamp(F / 9 * weight, .12, 1)); if (F > 4.5 && weight > .6 && !surf(b.c[n], b.c[n + 2])) fx.dust(b.c[n], b.c[n + 1] - .08, b.c[n + 2], 3); } if (F > 4) { this.painTime = .7; this.dazedTime = max(this.dazedTime || 0, clamp(F * .06, 0, .8)); } o.hitForce?.(F, b.ep[b.hitPart], this); }
    if (this.pullTime) this.segue(dt); for (const c of this.lat) this.drivenOver(c, dt); this.topple(v0); this.stillTime = b.shakeAll < .6 && b.touchState ? this.stillTime + dt : max(0, this.stillTime - dt * 2); if (b.quietTime > .45) { b.dorme = 1; b.v.fill(0); b.w.fill(0); } this.painTime -= dt; this.writeAt(dt);
  }
  floatsUp() { const b = this.b, x = b.x[0], z = b.x[2]; return b.agua > -1e8 && b.x[1] < b.agua + .1 && ground(x, z, b.x[1], true) < b.agua - 1.1; }
  mexe() { const b = this.b; for (const c of this.lat) if (c.v.speed > .8 && hypot(c.v.x - b.x[0], c.v.z - b.x[2]) < c.R + b.R) return 1; const P = G.P; if (P !== this.o && !P.car && !P.ragdoll && hypot(P.vx, P.vz) > .6 && b.perto(P.x, P.y + .3, P.z)[1] < .16) return 1; return this.pullTime ? hypot(this.o.x - b.x[0], this.o.z - b.x[2]) > .5 : 0; }
  drivenOver(c, dt) {
    const v = c.v; if (v.speed > 1 && c.embaixo(this.b)) this.released = { v, t: .25 }; c.slideOff(this, dt); this.rod = max(0, (this.rod || 0) - dt); if (this.rod > 0 || v.speed < 1.2) return; const n = c.roda(this.b); if (n < 0) return; this.rod = .22; const k = clamp(v.speed / 12, .3, 1), i = this.b.ep[n]; v.bhv += .55 * k; v.bpv += (Math.random() - .5) * .5 * k; v.brv += (Math.random() - .5) * .6 * k; sfx.baque(this.b.c[n * 3], this.b.c[n * 3 + 1], this.b.c[n * 3 + 2], .5 * k); this.b.pushPart(i, v.vx * 1.6, 5 * k, v.vz * 1.6); this.b.w[i * 3 + 1] += (Math.random() - .5) * 6 * k;
  }
  topple([vx, vy, vz]) {
    const s = hypot(vx, vz); if (s < 5 || this.t < .1) return; const b = this.b; for (const p of G.peds) if (p !== this.o && !p.down && !p.ragdoll && !p.quest && !p.remoto && !p.car && abs(p.x - b.x[0]) < .6 && abs(p.z - b.x[2]) < .6 && b.x[1] - p.y > -.2 && b.x[1] - p.y < 1.9) { p.hurt(s, vx * .45, vz * .45); for (let i = 0; i < PART_COUNT * 3; i++) b.v[i] *= .7; }
  }
  segue(dt) { const b = this.b, dx = this.pullTime[0] - b.x[0], dz = this.pullTime[1] - b.x[2], d = hypot(dx, dz); if (d < .25 || this.t < .5) return; if (d > 5) { for (let i = 0; i < PART_COUNT; i++) { b.x[i * 3] += dx; b.x[i * 3 + 2] += dz; } return; } const k = min(1, dt * 6 * clamp(this.t - .5)); for (let i = 0; i < PART_COUNT; i++) { b.v[i * 3] += (dx * 2.2 - b.v[i * 3]) * k; b.v[i * 3 + 2] += (dz * 2.2 - b.v[i * 3 + 2]) * k; } }

  writeAt(dt) {
    const { b, h, o, s } = this, A = h.A, g = h.g, parent = parents(), n = parent.length, q = h.q, F = A.F, iy = [0, -sin(this.yaw / 2), 0, cos(this.yaw / 2)], k = 1 - smooth(this.t / .45), D = [], W = []; for (let p = 0; p < PART_COUNT; p++) { D[p] = quatVezes(iy, take4(b.q, p)); if (k > 0) D[p] = quatVezes(D[p], halfway(UM, this.C[p], k)); }
    const x = b.x[0], z = b.x[2], gy = ground(x, z, b.x[1] - .5, true), single = b.touchState ? .13 : .95; this.solo = (this.solo ?? .95) + clamp(single - (this.solo ?? .95), -.06, .06); const y = max(gy, b.x[1] - this.solo * s); if (this.pullTime === undefined) { o.x = x; o.z = z; o.y = y; o.gy = gy; } g.position.set(x, y, z); g.rotation.set(0, this.yaw, 0);
    for (let i = 0; i < n; i++) { const p = OWNER[i], Wp = parent[i] < 0 ? null : W[parent[i]]; let w; if (p >= 0) w = quatVezes(D[p], take4(F, i)); else if (i === NECK) w = quatVezes(halfway(D[CHEST], D[HEAD], .4), take4(F, i)); else if (i === COLLARBONE[0] || i === COLLARBONE[1]) w = quatVezes(D[CHEST], take4(F, i)); else { const l = k > 0 ? halfway(take4(this.L, i), take4(this.q0, i), i > 26 ? max(k, .55) : k) : i > 26 ? halfway(take4(this.L, i), take4(this.q0, i), .55) : take4(this.L, i); W[i] = quatVezes(Wp, l); q.set(l, i * 4); continue; } W[i] = w; q.set(Wp ? quatVezes(turn(Wp), w) : w, i * 4); }
    const e = wheel(take4(b.q, 0), ...A.queda.e.raiz), r = wheel(iy, x + e[0] * s - g.position.x, b.x[1] + e[1] * s - g.position.y, z + e[2] * s - g.position.z); h.r[0] = r[0] / s; h.r[1] = r[1] / s; h.r[2] = r[2] / s; h.qf.set(q); h.rf.set(h.r); h.fromPhysics(this.isDead || this.painTime > 0, dt);
  }
  fim() { const i = falls.L.indexOf(this); if (i >= 0) falls.L.splice(i, 1); this.b.solto = 1; if (this.o.ragdoll === this) this.o.ragdoll = null; if (this.h.ragdoll === this) this.h.ragdoll = null; const W = this.h.peso, p = this.h.g.position; W.x = p.x; W.py = p.y; W.z = p.z; W.ya = this.h.g.rotation.y; W.vx = W.vy = W.vz = W.v = 0; W.solta(); }
}

export function knockOver(o, op = {}) {
  const h = o.h; if (!h?.g || o.ragdoll) return o.ragdoll || null; const P = G.P, q = falls.q; if (o !== P) { const [px, , pz] = P.pos, D = hypot(o.x - px, o.z - pz); if (D > [40, 60, 70][q] || !h.g.visible) return null; let n = 0; for (const c of falls.L) if (!c.b.dorme) n++; if (n >= FITS[q]) return null; if (falls.L.length > 24) falls.L.find(c => c.b.dorme && c.o !== P)?.fim(); }
  if (surf(o.x, o.z) === 6 && waterY(o.x, o.z) > ground(o.x, o.z, o.y + .8) + 1) return null; if (op.pose) { const d = op.pose; h.q.set(d.q); h.r.set(d.r); h.qf.set(d.qf); h.rf.set(d.rf); d.g.updateWorldMatrix(true, false); d.g.getWorldPosition(h.g.position); h.g.quaternion.copy(d.g.getWorldQuaternion(new THREE.Quaternion())); h.g.rotation.reorder('YXZ'); } const c = o.ragdoll = h.ragdoll = new Fall(o, op); c.lat = []; h.costas = 0; h.st = 'down'; h.ts = 0; falls.L.push(c); return c;
}
export function carHit(o, v) { const s = hypot(v.vx, v.vz) || 1, x = v.vx / s, z = v.vz / s, k = clamp((s - 3) * .5, 0, 7), f = clamp((s - 4) * .05, 0, .52); return { vx: (o.h.peso.vx || 0) + v.vx * f, vz: (o.h.peso.vz || 0) + v.vz * f, vy: clamp((s - 3) * .27, 0, 5), wx: -z * k, wy: (Math.random() - .5) * k * .5, wz: x * k, pe: s < 6 ? 1 : 0 }; }
export function throwBody(v, vx, vy, vz) { const s = hypot(vx, vz), a = Math.sign(v.inc || -v.toppled || Math.random() - .5), X = cos(v.yaw) * a, Z = -sin(v.yaw) * a, k = clamp(s * .16, .3, 2.6), g = clamp(v.incv || 0, -4, 4); return { vx: vx * .96 + X * 1.1, vy: vy * .75, vz: vz * .96 + Z * 1.1, wx: cos(v.yaw) * k - sin(v.yaw) * g, wy: (Math.random() - .5) * 2, wz: -sin(v.yaw) * k - cos(v.yaw) * g, solta: v, pe: 0 }; }
export function getUp(o) {
  const c = o.ragdoll; if (!c) return; const { b, h, s } = c, g = h.g, nose = wheel(take4(b.q, CHEST), 0, 0, 1)[1], front = nose < -.02, ax = (b.x[HEAD * 3] - b.x[0]) * (front ? 1 : -1), az = (b.x[HEAD * 3 + 2] - b.x[2]) * (front ? 1 : -1), L = h.A.L, e = (L.h + L.a + L.b) / .95 * s, off = (front ? .36 : -.60) * e; let yaw = hypot(ax, az) > .15 ? Math.atan2(ax, az) : c.yaw, x = b.x[0], z = b.x[2], y; const y0 = b.x[1] - .13 * s;
  for (const t of [1, .6, .25, 0]) { x = b.x[0] - sin(yaw) * off * t; z = b.x[2] - cos(yaw) * off * t; y = floorAt(x, z, y0 + .1); if (y < y0 - .3) y = floorAt(x, z, y0 + .5); if (abs(y - y0) < .6 && isClear(x, z, y)) break; } c.fim(); h.gp ||= new THREE.Vector3(); h.gq ||= new THREE.Quaternion(); h.gp.copy(g.position); h.gq.copy(g.quaternion); yaw = wrapA(yaw); o.cameraLeap = new THREE.Vector2(b.x[0] - x, b.x[2] - z); o.x = x; o.z = z; o.yaw = yaw; o.y = y; g.position.set(x, o.y, z); g.rotation.set(0, yaw, 0); h.rebase(); h.qf.set(h.q); h.rf.set(h.r); const W = h.peso; W.x = x; W.py = o.y; W.z = z; W.ya = yaw; W.didJump = false; h.st = 'down'; h.ts = 1; h.costas = 0; h.o.faceDown = +front; h.passo(); h.switchTo('levanta', .55);
}
export function remoteFall(o, fallen, dt, de) {
  let c = o.ragdoll; const fresh = !o.wasSeen; o.wasSeen = 1; if (!fallen) {
    o.hasFallen = 0; if (c) { const { x, z, yaw } = o; if (hypot(c.b.x[0] - x, c.b.x[2] - z) > 4) c.fim(); else { getUp(o); o.folga = { x: o.x - x, z: o.z - z, a: wrapA(o.yaw - yaw), t: 1 }; o.x = x; o.z = z; o.yaw = yaw; } }
    const f = o.folga; if (f) { if ((f.t -= dt / 1.8) <= 0) o.folga = null; else { const k = smooth(f.t); o.x += f.x * k; o.z += f.z * k; o.yaw = wrapA(o.yaw + f.a * k); o.y = floorAt(o.x, o.z, o.y + .2); } } return 0;
  }
  const u = o.fila.q.at(-1); if (!c && !o.hasFallen) {
    o.hasFallen = 1; if (fresh) return 0; const v = de?.moto && de.speed > 1.5 ? 0 : G.cars.find(v => { if (v.speed < 3 || abs(v.y - o.y) > 2) return 0; const s = sin(v.yaw), k = cos(v.yaw), X = o.x - v.x, Z = o.z - v.z; return abs(X * s + Z * k) < v.hz + 1.2 && abs(X * k - Z * s) < v.hx + .7; });
    c = knockOver(o, v === 0 ? throwBody(de, de.vx, 1.5 + de.speed * .12, de.vz) : v ? carHit(o, v) : u?.v && hypot(...u.v) > 1 ? { vx: u.v[0], vy: u.v[1], vz: u.v[2] } : { jx: -sin(o.yaw) * 14, jy: 5, jz: -cos(o.yaw) * 14 });
  }
  if (!c) return 0; c.pullTime = u ? [u.a[0], u.a[2]] : [o.x, o.z]; c.isDead = o.isDead ? 1 : 0; o.h.g.visible = o.D < 260; return 1;
}
export const falls = {
  L: [], q: 1, lat: new Map(),
  passo(dt) {
    if (!this.L.length) { this.lat.size && this.lat.clear(); const v = G.P.car; if (v && v.speed < 2 && !(G.time - v.fallTime < 4)) { v.fallTime = G.time; v.fallPitch = profile(v); } return; } if (dt <= 0) return; for (const c of [...this.L]) { if (c.o.gone || c.o.h !== c.h) { c.fim(); continue; } const x = c.b.x[0], z = c.b.x[2]; c.lat.length = 0; for (const v of G.cars) { if (v.gone || !v.m?.g || abs(v.x - x) > v.hz + 2.2 || abs(v.z - z) > v.hz + 2.2 || abs(v.y - c.b.x[1]) > 3.5) continue; let t = this.lat.get(v); if (!t) this.lat.set(v, t = new Bodywork(v)); if (t.dt !== G.time) { t.dt = G.time; t.poe(); } c.lat.push(t); } c.passo(dt); }
    for (const v of this.lat.keys()) if (v.gone) this.lat.delete(v);
  },
  explode(x, y, z, R = 6.5) { const play = (o, d) => { const k = 1 - d / R, X = (o.x - x) / (d || 1), Z = (o.z - z) / (d || 1); return [X * 9 * k, 3 + 4 * k, Z * 9 * k]; }; for (const c of this.L) { const d = hypot(c.b.x[0] - x, c.b.x[2] - z); if (d > R) continue; const [a, b, e] = play({ x: c.b.x[0], z: c.b.x[2] }, d); for (let i = 0; i < PART_COUNT; i++) { c.b.v[i * 3] += a; c.b.v[i * 3 + 1] += b * (.7 + Math.random() * .6); c.b.v[i * 3 + 2] += e; } c.b.wakeUp(); } for (const p of [...G.peds]) { if (p.quest || p.ragdoll || p.car) continue; const d = hypot(p.x - x, p.z - z); if (d > R || abs(p.y - y) > 4) continue; const [a, b, e] = play(p, d); p.hurt(80 * (1 - d / R), a, e); p.ragdoll?.b.launch(a, b, e, e * .5, 0, -a * .5); } },
};
