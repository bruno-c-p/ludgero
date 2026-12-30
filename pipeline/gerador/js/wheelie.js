import { U, clamp, lerp } from './core.js'; import { surf } from './world.js'; import { isLight } from './pedalada.js'; import { fx } from './fx.js'; import { sfx } from './audio.js';
const { sin, cos, abs } = Math;
const MOTORBIKE = { eq: .80, raspa: 1.10, cauda: [.35, -.98], sobe: 8, cai: 5, segura: 3.2, min: 1.5 }, BICI = { eq: .70, raspa: .96, cauda: [.26, -.88], sobe: 7.2, cai: 4.6, segura: 3.4, min: 1 };
export const wheelieSpec = v => v.fg_ ||= { ...(isLight(v) ? BICI : MOTORBIKE), ...v.S.grau };
export const highness = v => clamp((v.wheelieAngle || 0) / .5);

export function wheelie(v, dt, o) {
  const g = wheelieSpec(v), f = v.vf, wants = v.grau && v.drv && !o.isDead, brakes = v.hb || v.th < 0; let t = v.wheelieAngle, w = v.empv; v.raspa = 0;
  if (!t) { if (!(wants && v.th > .2 && !v.hb && f > g.min && abs(v.inc) < .35)) return; w = .4; v.empd = 0; v.dois = G_.hasPassenger?.(v) ? 1 : 0; }
  const d = v.dois, eq = g.eq - d * .12 - o.dh, passes = t - eq, force = wants && v.th > 0 ? g.sobe * v.th * lerp(1, .35, clamp(t / eq)) * (1 - .3 * clamp(f / v.S.v) ** 4) * Math.min(1, o.mu + .25) : 0;
  w += (force + g.cai * (1 + d * .3) * sin(passes) - (wants ? 0 : 5) - (brakes ? 7 * lerp(1, .7, clamp(t / eq)) : 0) - (f < .7 ? 5 : 0) - g.segura * (1 - d * .2) * w) * dt;
  if (t > g.raspa) { w -= (36 * (t - g.raspa) + 4 * w) * dt; if (abs(f) > .5) { v.raspa = clamp(abs(f) / 7, .25, 1); const k = Math.max(0, 1 - 2.2 * dt / abs(f)); v.vx *= k; v.vz *= k; v.vf *= k; } }
  t += w * dt; v.empd += abs(f) * dt;
  if (t > g.raspa + .11 || t > g.raspa && w > 1.6) { if (v.god) { t = g.raspa; w = 0; } else { v.wheelieAngle = t; v.empv = w; v.cai(v.vx * .6, v.vz * .6); return; } }
  if (t <= 0) { t = 0; land(v, -w); w = 0; } v.wheelieAngle = t; v.empv = w;
}
export function endWheelie(v, dt) { v.raspa = 0; if (!v.wheelieAngle) return; v.wheelieAngle *= Math.exp(-dt * (v.toppled ? 5 : .5)); if (v.wheelieAngle < .02) v.wheelieAngle = 0; v.empv = 0; }
function land(v, w) {
  const q = clamp(w / 2.2); v.bpv += q * .5; if (!v.near || q < .15) return; const s = sin(v.yaw), c = cos(v.yaw), z = v.S.zf ?? v.S.wb / 2, X = v.x + s * z, Z = v.z + c * z, sf = surf(X, Z);
  sfx.baque(X, v.y + .1, Z, .25 + q * .45); if (abs(v.vf) > 3) sf === 1 || sf === 2 ? fx.tireOf(X, v.y, Z, v.vx, v.vz, .3 + q * .4) : fx.dust(X, v.y + .1, Z, 3); if (v === G_.P?.car) { G_.shake = Math.max(G_.shake || 0, q * .1); G_.onLanded?.(v.empd); }
}
export function spinFront(v, dt) { v.vgf = v.wheelieAngle > .04 ? (v.vgf ?? v.vf) * (1 - .22 * dt) : v.vf; v.spin += v.vgf * dt; }
export function tiltBody(v, b) { const t = v.wheelieAngle || 0; if (!t) { b.position.set(0, 0, 0); return; } const [y, z] = wheeliePoint(v, 0, 0), l = b.rotation.z; b.rotation.x -= t; b.position.set(-sin(l) * y, cos(l) * y, z); }
export function wheeliePoint(v, y, z) { const t = v.wheelieAngle || 0, r = v.m.wheels[1], Y = y - r.r, Z = z - r.position.z, s = sin(t), c = cos(t); return [r.r + Y * c + Z * s, r.position.z + Z * c - Y * s]; }
export function sparks(v, dt) {
  if (!v.raspa || !v.near) return; const [y, z] = wheeliePoint(v, ...wheelieSpec(v).cauda), X = v.x + sin(v.yaw) * z, Z = v.z + cos(v.yaw) * z, sf = surf(X, Z), hard = sf === 1 || sf === 2 || sf === 4, n = dt * (hard ? 150 : 40) * v.raspa * (hard ? 1 - U.uWet.value * .7 : 1), k = Math.floor(n + Math.random());
  if (k) hard ? fx.hardSpark(X, v.y + Math.max(.02, y), Z, v.vx, v.vz, k) : fx.dust(X, v.y + .08, Z, 1);
}
export const packWheelie = v => Math.round(clamp(v.wheelieAngle || 0, 0, 1.6) * 100) << 5;
export function wheelieFar(v, marks, dt) { const target = (marks >> 5) / 100, a = v.wheelieAngle || 0; v.wheelieAngle = a + (target - a) * (1 - Math.exp(-dt * 13)); if (v.wheelieAngle < .01 && !target) { if (v.wheelieAngle) land(v, 1); v.wheelieAngle = 0; } v.raspa = v.wheelieAngle > wheelieSpec(v).raspa - .02 && abs(v.vf) > .5 ? clamp(abs(v.vf) / 7, .25, 1) : 0; }
let G_ = {}; export const setWheelieGame = g => G_ = g;
