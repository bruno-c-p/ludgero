import { clamp, wrapA, damp } from './core.js'; import { surf, ground } from './world.js'; import { G } from './veh.js'; import { fx } from './fx.js'; import { engineFar, exhaust } from './pedalada.js'; import { wheelieFar, spinFront, sparks } from './wheelie.js'; import { balanceFar as deitaDeLonge } from './balance.js'; import { groundUnder, neighbors, touchWorld } from './physics.js';
export const now = () => performance.now(), r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;

export class SampleQueue {
  constructor(ang, delay = 140) { this.atraso = delay; this.ang = ang; this.q = []; this.off = null; }
  syncOffset(ms) { const o = now() - ms; this.off = this.off === null || Math.abs(o - this.off) > 2000 ? o : Math.min(this.off + (now() - (this.em || 0)) * .0022, o); this.em = now(); }
  poe(ms, a) { this.syncOffset(ms); const u = this.q[this.q.length - 1]; if (u && ms <= u.ms) this.q.length = 0; else if (u && ms - u.ms > 600) this.q.push({ ms: ms - 200, a: u.a }); this.q.push({ ms, a }); if (this.q.length > 30) this.q.shift(); }
  le() {
    const q = this.q; if (!q.length) return null; const t = now() - this.off - this.atraso; while (q.length > 2 && q[1].ms <= t) q.shift(); const [A, B] = q; if (!B || t <= A.ms) return [A.a, B ? 0 : Math.max(0, (t - A.ms) / 1000)]; if (t >= B.ms) return [B.a, (t - B.ms) / 1000];
    const k = (t - A.ms) / (B.ms - A.ms), a = A.a, b = B.a; if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 25) return [b, 0]; return [b.map((v, i) => typeof v !== 'number' || typeof a[i] !== 'number' ? v : this.ang.includes(i) ? a[i] + wrapA(v - a[i]) * k : a[i] + (v - a[i]) * k), 0];
  }
}

export const GAP = 66, extrapolate = (a, v, T, i = 0) => { T = Math.min(T, .5); return [a[i] + v[0] * T, a[i + 1] + v[1] * T, a[i + 2] + v[2] * T]; };
export class StepQueue extends SampleQueue {
  constructor() { super([3, 9]); }
  poe(ms, a, v = [0, 0, 0], i = 0) { this.syncOffset(ms); const u = this.q.at(-1); if (u && ms <= u.ms) this.q.length = 0; this.q.push({ ms, a, v, i }); if (this.q.length > 30) this.q.shift(); }
  leva(u, ms) { const a = u.a.slice(); a.splice(u.i, 3, ...extrapolate(u.a, u.v, Math.max(0, ms - u.ms) / 1000, u.i)); return a; }
  le() {
    const q = this.q; if (!q.length) return null; const t = now() - this.off - this.atraso; while (q.length > 2 && q[1].ms <= t) q.shift(); const [A, B] = q; if (!B) return [this.leva(A, t), Math.max(0, (t - A.ms) / 1000)]; if (t >= B.ms) return [this.leva(B, t), (t - B.ms) / 1000];
    const g = Math.min(GAP, B.ms - A.ms), k = (t - B.ms + g) / g; if (k <= 0) return [this.leva(A, t), 0]; const a = this.leva(A, B.ms - g), b = B.a; if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 25) return [b, 0]; return [b.map((v, i) => this.ang.includes(i) ? a[i] + wrapA(v - a[i]) * k : a[i] + (v - a[i]) * k), 0];
  }
}

export const netLine = { lat: 40 };
export function advanceCar(a, w, ac, T) {
  let x = a[0], z = a[2], vx = a[6], vz = a[8]; const N = 4, h = T / N, cw = Math.cos(w * h), sw = Math.sin(w * h);
  for (let i = 0; i < N && h; i++) { const q = Math.hypot(vx, vz) || 1, k = Math.max(0, q + ac * h) / q, X = (vx * cw + vz * sw) * k, Z = (vz * cw - vx * sw) * k; x += (vx + X) / 2 * h; z += (vz + Z) / 2 * h; vx = X; vz = Z; } return [x, z, vx, vz];
}
export const PREV = .45, turnRateOf = (a, V, i = 12) => V > 1 ? clamp(a[i], -2.2, 2.2) : 0;
export class Prediction extends SampleQueue {
  constructor(max) { super([3, 4, 5], 0); this.max = max; this.e = [0, 0, 0, 0]; this.n = 0; this.v = 0; this.ex = null; }
  poe(ms, a) { const u = this.q.at(-1); super.poe(ms, a); const n = this.q.at(-1); this.ant = u && n.ms - u.ms < 700 && n.ms > u.ms ? u : null; this.ult = n; this.q = [n]; this.n++; if (this.ex && ms > this.ex.ms) this.ex = null; }
  takeOver(dx, dz, dw) { const x = this.ex ||= { ms: now() - (this.off || 0) + 2 * netLine.lat + 40, t: now(), x: 0, z: 0, w: 0, px: 0, pz: 0, pw: 0 }; x.x += dx; x.z += dz; x.w += dw; }
  le(dt = 0) {
    const u = this.q.at(-1); if (!u) return null; const a = u.a, p = this.ant && this.ult === u ? this.ant : null, age = Math.max(0, (now() - (this.off ?? now()) + netLine.lat - u.ms) / 1000), V = Math.hypot(a[6], a[8]), T = V < .35 ? 0 : Math.min(age, this.max), live = age > this.max + .5 ? 0 : 1, d = p ? (u.ms - p.ms) / 1000 : 1;
    const told = a.length > 12, w = told ? turnRateOf(a, V) : p && V > 1 ? clamp(wrapA(a[3] - p.a[3]) / d, -2.2, 2.2) : 0, ac = told ? a[13] : p ? clamp((V - Math.hypot(p.a[6], p.a[8])) / d, -9, 5) * .6 : 0;
    let [x, z, vx, vz] = advanceCar(a, told ? turnRateOf(a, V, 14) : w, ac, T);
    let yaw = a[3] + w * T, y = a[1]; if (T) { const g = ground(a[0], a[2], a[1] + .7, true); if (Math.abs(a[1] - g) < .3) y += clamp(ground(x, z, a[1] + 1.2, true) - g, -2, 2); } if (!live) vx = vz = 0;
    const E = this.ex; if (E) { const m = Math.max(0, 1 - 1.1 * dt); E.px += E.x * dt; E.pz += E.z * dt; E.pw += E.w * dt; E.x *= m; E.z *= m; E.w *= m; x += E.px; z += E.pz; yaw += E.pw; vx += E.x; vz += E.z; if (now() - E.t > 900) this.ex = null; }
    const e = this.e, S = this.s; if (S && this.v !== this.n) { e[0] = S[0] + S[4] * dt - x; e[1] = S[1] - y; e[2] = S[2] + S[5] * dt - z; e[3] = wrapA(S[3] + S[6] * dt - yaw); if (Math.hypot(e[0], e[2]) > 12) e.fill(0); } this.v = this.n; const k = Math.exp(-dt * (Math.hypot(e[0], e[2]) > 2 ? 4 : 7)); for (let i = 0; i < 4; i++) e[i] *= k;
    this.s = [x + e[0], y + e[1], z + e[2], yaw + e[3], vx, vz, w]; return [[x + e[0], y + e[1], z + e[2], yaw + e[3], a[4], a[5], vx, a[7] * live, vz, ...a.slice(9, 12)], w];
  }
}

export class PedPrediction extends Prediction {
  poe(ms, a) { super.poe(ms, [a[0], a[1], a[2], a[3], 0, 0, Math.sin(a[3]) * a[5], 0, Math.cos(a[3]) * a[5], a[4]]); }
  le(dt) { const r = super.le(dt); if (!r) return null; const a = r[0]; return [[a[0], a[1], a[2], a[3], a[9], Math.hypot(a[6], a[8])], 0]; }
}

export function feel(v, dt) { const V = v.speed; if (v.yawA !== undefined && dt > 0) { const k = 1 - Math.exp(-dt * 40); const g = wrapA(v.yaw - v.yawA) / dt, r = Math.atan2(v.vx, v.vz); v.turnAverage += (g - v.turnAverage) * k; v.curso += ((V > 3 && v.velA > 3 ? wrapA(r - v.rumoA) / dt : g) - v.curso) * k; v.accelAverage += (clamp((V - v.velA) / dt, -9, 5) - v.accelAverage) * k; } else v.turnAverage = v.accelAverage = v.curso = 0; v.yawA = v.yaw; v.velA = V; v.rumoA = Math.atan2(v.vx, v.vz); }
export const MOTION = v => [r2(clamp(v.turnAverage || 0, -9, 9)), r2(v.accelAverage || 0), r2(clamp(v.curso || 0, -9, 9))];
export const colorOf = v => v.m.u?.uC?.value.getHex?.() ?? null;
export const STATE = v => [r2(v.x), r2(v.y), r2(v.z), r3(wrapA(v.yaw)), r3(v.pitch), r3(v.roll), r2(v.vx), r2(v.vy), r2(v.vz), r3(v.steer), r2(v.rpm), r2(v.dmg)];
function step(dt) {
  const r = this.fila.le(dt); if (!r) return; const [a, w] = r; this.sleep = this.drv || this.ai || this.rider || Math.hypot(a[6], a[8]) > .3 ? 0 : 1; [this.x, this.y, this.z, this.yaw] = a; const q = 1 - Math.exp(-dt * 12); this.pitch += (a[4] - this.pitch) * q; this.roll += (a[5] - this.roll) * q; this.vx = a[6]; this.vy = a[7]; this.vz = a[8]; this.steer += (a[9] - this.steer) * q; this.rpm += (a[10] - this.rpm) * q; this.dmg = a[11]; if (this.dmg < 1) this.sunk = this.burn = 0; this.toppled = this.moto && Math.abs(this.roll) > .8 ? Math.sign(this.roll) : 0;
  const s = Math.sin(this.yaw), c = Math.cos(this.yaw), m = this.markBits | 0; this.vf = this.vx * s + this.vz * c; this.vl = this.vx * c - this.vz * s; this.yr = damp(this.yr, w + (this.fila.ex?.w || 0), 9, dt); this.hb = m & 1; this.th = m & 2 ? -1 : m & 4 ? 1 : 0; this.skid = Math.abs(this.vl) > 2.4 || this.hb && Math.abs(this.vf) > 4 ? .6 : 0; this.air = 0;
  if (this.moto) { wheelieFar(this, m, dt); deitaDeLonge(this, dt); } { spinFront(this, dt); const f = this.vf; this.af = clamp((f - (this.vfa ?? f)) / Math.max(dt, .004), -10, 8); this.vfa = this.vfa === undefined ? f : this.vfa + (f - this.vfa) * Math.min(1, dt * 8); this.af *= .35; this.al = clamp(this.yr * f, -10, 10); this.mola(dt, groundUnder(this, surf(this.x, this.z)), true); }
  if (this.near && Math.abs(this.vf) > .6) for (const o of neighbors(this).slice()) if (o.obj && touchWorld(this, o)) G.topple?.(o, this);
  if (this.S.pedala) { engineFar(this, dt); exhaust(this, dt); }
  this.driverOf(dt); this.place(dt); sparks(this, dt); if (this.near && this.skid && Math.random() < dt * 25) fx.tireOf(this.x - s * this.hz * .7, this.y, this.z - c * this.hz * .7, this.vx, this.vz, .5); if (this.near && this.dmg > .62 && Math.random() < dt * 14 * this.dmg) fx.smoke(this.x + s * this.hz * .7, this.y + 1, this.z + c * this.hz * .7, .8, this.dmg > .85 ? .04 : .35); this.buz = m & 8 && this.drv && now() - this.drv.fila.em < 2500 ? 1 : 0; if (this.m.siren) this.siren = m & 16 ? 1 : 0;
}
export function carArrived(v, ms, a) {
  const u = v.fila.q.at(-1); v.fila.poe(ms, a); if (!u || ms <= u.ms || ms - u.ms > 1500 || !(a[11] > u.a[11])) return; const speed = Math.hypot(a[6] - u.a[6], a[7] - u.a[7], a[8] - u.a[8]); if (speed < 3) return;
  setTimeout(() => { if (!v.gone && !G.cars.some(c => c !== v && !c.remoto && now() - (c.hitForce || -1e9) < 900 && Math.hypot(c.x - v.x, c.z - v.z) < 9)) v.onCrash?.(speed); }, v.fila.atraso);
}
export function setRemote(v, on, delay) { if (on) { if (v.remoto) return; v.remoto = 1; v.yawA = undefined; v.fila = new Prediction(delay ? .85 : PREV); v.step = step; v.crash = () => { }; v.hurt = d => G.manda({ t: 'd', id: v.nid || v.vid, d: r2(Math.min(.2, d)) }); } else if (v.remoto) { v.remoto = 0; v.buz = 0; delete v.step; delete v.crash; delete v.hurt; v.gv = undefined; v.sleep = 0; v.air = 0; v.q = null; v.inc = v.incv = 0; v.spinT = v.spin; } }
